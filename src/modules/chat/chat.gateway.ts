import { InjectQueue } from '@nestjs/bull';
import { UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Queue } from 'bull';
import { Server, Socket } from 'socket.io';
import { MatchesService } from '../matches/matches.service';
import { ChatService } from './chat.service';
import { messageDtoValidationSchema } from './dto/message.dto';
import { WsGuard } from './guards/chat.guard';

@WebSocketGateway(5001)
@UseGuards(WsGuard)
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  // TODO: Optimize queueing of messages that were not delivered
  // TODO: Implement encryption of messages

  @WebSocketServer() server: Server;
  connectedUsers: { [userId: string]: string } = {};

  constructor(
    private readonly chatService: ChatService,
    private readonly jwtService: JwtService,
    private readonly matchesService: MatchesService,
    @InjectQueue('messages') readonly queue: Queue,
  ) {}

  async handleConnection(client: Socket) {
    const token = this.extractTokenFromClient(client);
    if (!token) {
      this.server.to(client.id).emit('error', 'No token provided');
      client.disconnect();
    }
    try {
      const payload = await this.jwtService.verifyAsync(token);
      this.connectedUsers[client.id] = payload.id;

      await this.queue.add('userOnline', {
        userId: payload.id,
      });
    } catch {
      this.server
        .to(client.id)
        .emit('error', 'Malformed or expired token provided');
    }
  }

  async handleDisconnect(client: Socket) {
    await this.queue.add('userOffline', {
      userId: this.connectedUsers[client.id],
    });

    // Remove disconnected user from map
    delete this.connectedUsers[client.id];
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('sendMessage')
  async handleSendMessage(client: Socket, dto) {
    const { tempId, ...messageDto } = dto;

    try {
      const senderId = this.connectedUsers[client.id];
      if (senderId === messageDto.recipientId)
        return this.server
          .to(client.id)
          .emit('error', 'Sending message to self is not permitted');

      // validate message dto
      const validation =
        await messageDtoValidationSchema.safeParseAsync(messageDto);
      if (validation.success === false) {
        return this.server
          .to(client.id)
          .emit(
            'error',
            this.errorHandler(validation.error.flatten().fieldErrors),
          );
      }

      const message = await this.chatService.sendMessage(senderId, messageDto);

      // Send message to recipient
      await this.queue.add('message', {
        senderId,
        messageId: message._id,
      });

      // Inform user that message has been sent
      this.server.to(client.id).emit('messageSent', {
        tempId,
        matchId: message.matchId,
        messageId: message._id,
      });
    } catch (err) {
      // Send error message to user
      this.server.to(client.id).emit('error', this.errorHandler(err));
    }
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('markMessageViewed')
  async handleMarkMessageViewed(
    client: Socket,
    { messageId }: { messageId: string },
  ) {
    try {
      const message = await this.chatService.markMessageViewed(
        this.connectedUsers[client.id],
        messageId,
      );

      await this.queue.add('messageViewed', {
        senderId: message.senderId,
        payload: {
          matchId: message.matchId,
          messageId: message._id,
        },
      });
    } catch (err) {
      // Send error message to user
      this.server.to(client.id).emit('error', this.errorHandler(err));
    }
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('markMessagesViewed')
  async handleMarkMessagesViewed(client: Socket, messageIds: string[]) {
    try {
      if (messageIds.length === 0) return;

      // Ensure there are no duplicate message ids in array
      messageIds = Array.from(new Set(messageIds));

      const viewedMessages = await this.chatService.markMessagesViewed(
        this.connectedUsers[client.id],
        messageIds,
      );

      await this.queue.add('messagesViewed', {
        senderId: viewedMessages[0].senderId,
        payload: {
          matchId: viewedMessages[0].matchId,
          messageIds: viewedMessages.map((message) => message._id),
        },
      });
    } catch (err) {
      // Send error message to user
      this.server.to(client.id).emit('error', this.errorHandler(err));
    }
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('checkUserOnline')
  async checkUserOnline(client: Socket, { userId }: { userId: string }) {
    const socketIds = this.getUserSocketIds(userId);
    if (socketIds) this.server.to(client.id).emit('userOnline', userId);
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('typing')
  async handleUserTyping(
    client: Socket,
    { typing, recipientId }: { typing: boolean; recipientId: string },
  ) {
    try {
      const userId = this.connectedUsers[client.id];

      const match = await this.matchesService.getMatchByPair(
        userId,
        recipientId,
      );
      if (!match) throw new Error('Only matched users can chat');

      const recipientSocketIds = this.getUserSocketIds(recipientId);
      if (!recipientSocketIds) return;

      // Send typing status to recipient
      recipientSocketIds.forEach((recipientSocketId) =>
        this.server
          .to(recipientSocketId)
          .emit('typing', { typing, userId: userId }),
      );
    } catch (err) {
      console.error('Error handling user typing:', err);

      // Send error message to user
      this.server.to(client.id).emit('error', this.errorHandler(err));
    }
  }

  getUserSocketIds(userId: string): string[] | null {
    const socketIds = Object.keys(this.connectedUsers)
      .filter((key) => this.connectedUsers[key] === userId)
      .map((key) => key);

    return socketIds.length === 0 ? null : socketIds;
  }

  async broadcastUserOnlineOrOffline(userId: string, offline = false) {
    const userMatchesAndMatchRequests =
      await this.chatService.getUserMatchesAndMatchRequestsIds(userId);

    // Let all user matches and received match requests know that the user is online
    userMatchesAndMatchRequests.forEach((matchId) => {
      const socketIds = this.getUserSocketIds(matchId);
      if (socketIds) {
        socketIds.forEach((socketId) => {
          this.server
            .to(socketId)
            .emit(offline ? 'userOffline' : 'userOnline', userId);
        });
      }
    });
  }

  private errorHandler(err: any) {
    return { message: err.message, data: err.data || err.error };
  }

  private extractTokenFromClient(client: Socket): string | undefined {
    // Extract token from Socket
    const bearerToken =
      client.handshake.auth.token || client.handshake.headers.authorization;
    const [type, token] = bearerToken?.split(' ') ?? [];

    return type === 'Bearer' ? token : undefined;
  }
}
