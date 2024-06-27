import { InjectQueue } from '@nestjs/bull';
import { UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsResponse,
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

  @WebSocketServer() server: Server;
  connectedUsers: { [userId: string]: string } = {};

  constructor(
    private readonly chatService: ChatService,
    private readonly jwtService: JwtService,
    private readonly matchesService: MatchesService,
    @InjectQueue('chat') readonly queue: Queue,
  ) {}

  async handleConnection(client: Socket) {
    const token = this.extractTokenFromClient(client);
    if (!token) {
      this.server.to(client.id).emit('error', 'No token provided');
      client.disconnect();
    }
    try {
      const payload = await this.jwtService.verifyAsync(token);

      // Get previous connection, if any
      const previousConnection = Object.keys(this.connectedUsers).find(
        (key) => this.connectedUsers[key] === payload.id,
      );

      if (previousConnection) {
        // Disconnect user from server
        const sockets = await this.server.volatile.fetchSockets();
        const socket = sockets.find(
          (socket) => socket.id === previousConnection,
        );
        socket.disconnect();

        delete this.connectedUsers[previousConnection];
      }

      // Add connected user to map
      this.connectedUsers[client.id] = payload.id;

      // Broadcast that user is now online if they were not previously connected
      if (!previousConnection)
        await this.queue.add('userOnline', {
          userId: payload.id,
        });

      // Check for online matches and broadcast event
      await this.queue.add('checkForOnlineMatches', {
        userId: this.connectedUsers[client.id],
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
  async requestPublicKey(
    client: Socket,
    dto: RequestPublicKeyDto,
  ): Promise<WsResponse> {
    const validation =
      await requestPublicKeyValidationSchema.safeParseAsync(dto);
    if (validation.success === false) {
      return {
        event: 'error',
        data: this.errorHandler(validation.error.flatten().fieldErrors),
      };
    }

    const { recipientId } = dto;
    const senderId = this.connectedUsers[client.id];
    if (senderId === recipientId)
      return {
        event: 'error',
        data: this.errorHandler('Exchanging keys with self is not permitted'),
      };

    // Check if sender and recipient are matched
    const match = await this.matchesService.getMatchByPair(
      senderId,
      recipientId,
    );
    if (!match)
      return {
        event: 'error',
        data: this.errorHandler(
          'You can only exchange keys with a matched user',
        ),
      };

    await this.queue.add('requestPublicKey', {
      senderId,
      recipientId,
    });
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('sendPublicKey')
  async sendPublicKey(
    client: Socket,
    dto: SendPublicKeyDto,
  ): Promise<WsResponse> {
    const validation = await sendPublicKeyValidationSchema.safeParseAsync(dto);
    if (validation.success === false) {
      return {
        event: 'error',
        data: this.errorHandler(validation.error.flatten().fieldErrors),
      };
    }

    const { publicKey, recipientId } = dto;
    const senderId = this.connectedUsers[client.id];
    if (senderId === recipientId)
      return {
        event: 'error',
        data: this.errorHandler('Sending public key to self is not permitted'),
      };

    // Check if sender and recipient are matched
    const match = await this.matchesService.getMatchByPair(
      senderId,
      recipientId,
    );
    if (!match)
      return {
        event: 'error',
        data: this.errorHandler(
          'You can only exchange keys with a matched user',
        ),
      };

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
  ): Promise<WsResponse> {
    const { tempId, ...messageDto } = dto;

    try {
      const senderId = this.connectedUsers[client.id];
      if (senderId === messageDto.recipientId)
        return {
          event: 'error',
          data: this.errorHandler('Sending message to self is not permitted'),
        };

      // validate message dto
      const validation =
        await messageDtoValidationSchema.safeParseAsync(messageDto);
      if (validation.success === false) {
        return {
          event: 'error',
          data: this.errorHandler(validation.error.flatten().fieldErrors),
        };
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
      return { event: 'error', data: this.errorHandler(err) };
    }
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('markMessageViewed')
  async handleMarkMessageViewed(
    client: Socket,
    { messageId }: { messageId: string },
  ): Promise<WsResponse> {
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
      return { event: 'error', data: this.errorHandler(err) };
    }
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('markMessagesViewed')
  async handleMarkMessagesViewed(
    client: Socket,
    messageIds: string[],
  ): Promise<WsResponse> {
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
      return { event: 'error', data: this.errorHandler(err) };
    }
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('checkUserOnline')
  async checkUserOnline(
    client: Socket,
    { userId }: { userId: string },
  ): Promise<WsResponse> {
    const socketId = this.getUserSocketId(userId);
    if (socketId) return { event: 'userOnline', data: userId };
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('typing')
  async handleUserTyping(
    client: Socket,
    { typing, recipientId }: { typing: boolean; recipientId: string },
  ): Promise<WsResponse> {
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
      return { event: 'error', data: this.errorHandler(err) };
    }
  }

  getUserSocketId(userId: string): string | undefined {
    return Object.keys(this.connectedUsers).find(
      (socketId) => this.connectedUsers[socketId] === userId,
    );
  }

  private errorHandler(err: any) {
    return { message: err.message || err, data: err.data || err.error };
  }

  private extractTokenFromClient(client: Socket): string | undefined {
    // Extract token from Socket
    const bearerToken =
      client.handshake.auth.token || client.handshake.headers.authorization;
    const [type, token] = bearerToken?.split(' ') ?? [];

    return type === 'Bearer' ? token : undefined;
  }
}
