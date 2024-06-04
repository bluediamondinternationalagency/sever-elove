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
import { MessageDto, messageDtoValidationSchema } from './dto/message.dto';
import {
  RequestPublicKeyDto,
  SendPublicKeyDto,
  requestPublicKeyValidationSchema,
  sendPublicKeyValidationSchema,
} from './dto/publicKey.dto';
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

      // Delete any previous connection
      Object.keys(this.connectedUsers).find(
        (key) => delete this.connectedUsers[key],
      );

      // Add connected user to map
      this.connectedUsers[client.id] = payload.id;

      await this.queue.add('userOnline', {
        userId: payload.id,
      });
    } catch {
      this.server
        .to(client.id)
        .emit('error', 'Malformed or expired token provided');
      client.disconnect();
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
  @SubscribeMessage('requestPublicKey')
  async requestPublicKey(client: Socket, dto: RequestPublicKeyDto) {
    const validation =
      await requestPublicKeyValidationSchema.safeParseAsync(dto);
    if (validation.success === false) {
      return this.server
        .to(client.id)
        .emit(
          'error',
          this.errorHandler(validation.error.flatten().fieldErrors),
        );
    }

    const { recipientId } = dto;
    const senderId = this.connectedUsers[client.id];
    if (senderId === recipientId)
      return this.server
        .to(client.id)
        .emit('error', 'Exchanging keys with self is not permitted');

    // Check if sender and recipient are matched
    const match = await this.matchesService.getMatchByPair(
      senderId,
      recipientId,
    );
    if (!match)
      return this.server
        .to(client.id)
        .emit('error', 'You can only exchange keys with a matched user');

    await this.queue.add('requestPublicKey', {
      senderId,
      recipientId,
    });
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('publicKey')
  async sendPublicKey(client: Socket, dto: SendPublicKeyDto) {
    const validation = await sendPublicKeyValidationSchema.safeParseAsync(dto);
    if (validation.success === false) {
      return this.server
        .to(client.id)
        .emit(
          'error',
          this.errorHandler(validation.error.flatten().fieldErrors),
        );
    }

    const { publicKey, recipientId } = dto;
    const senderId = this.connectedUsers[client.id];
    if (senderId === recipientId)
      return this.server
        .to(client.id)
        .emit('error', 'Sending public key to self is not permitted');

    // Check if sender and recipient are matched
    const match = await this.matchesService.getMatchByPair(
      senderId,
      recipientId,
    );
    if (!match)
      return this.server
        .to(client.id)
        .emit('error', 'You can only exchange keys with a matched user');

    await this.queue.add('sendPublicKey', {
      senderId,
      publicKey,
      recipientId,
    });
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    client: Socket,
    dto: MessageDto & { tempId: string },
  ) {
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

      await this.queue.add('messageSent', {
        senderId,
        payload: {
          tempId,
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

      if (!message) return;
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
      // Ensure there are no duplicate message ids in array
      messageIds = Array.from(new Set(messageIds));

      if (messageIds.length === 0) return;

      const viewedMessages = await this.chatService.markMessagesViewed(
        this.connectedUsers[client.id],
        messageIds,
      );

      if (viewedMessages.length === 0) return;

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
    const socketId = this.getUserSocketId(userId);
    if (socketId) this.server.to(client.id).emit('userOnline', userId);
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

      const recipientSocketId = this.getUserSocketId(recipientId);
      if (!recipientSocketId) return;

      this.server
        .to(recipientSocketId)
        .emit('typing', { typing, userId: userId });
    } catch (err) {
      console.error('Error handling user typing:', err);

      // Send error message to user
      this.server.to(client.id).emit('error', this.errorHandler(err));
    }
  }

  getUserSocketId(userId: string) {
    return Object.keys(this.connectedUsers).find(
      (socketId) => this.connectedUsers[socketId] === userId || undefined,
    );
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
