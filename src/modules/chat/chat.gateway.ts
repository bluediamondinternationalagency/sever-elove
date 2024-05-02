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
  async handleSendMessage(client: Socket, messageDto: MessageDto) {
    try {
      const senderId = this.connectedUsers[client.id];
      if (senderId === messageDto.recipientId)
        this.server
          .to(client.id)
          .emit('error', 'Sending message to self is not permitted');

      // validate message dto
      const validation =
        await messageDtoValidationSchema.safeParseAsync(messageDto);
      if (validation.success === false) {
        this.server
          .to(client.id)
          .emit(
            'error',
            this.errorHandler(validation.error.flatten().fieldErrors),
          );
      }

      const message = await this.chatService.sendMessage(
        this.connectedUsers[client.id],
        messageDto,
      );

      // Send message to recipient
      await this.queue.add('message', {
        senderId,
        messageId: message._id,
      });
    } catch (err) {
      console.error(err);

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
      this.server.to(client.id).emit('error', { message: err.message });
    }
  }

  getUserSocketIds(userId: string): string[] | null {
    const socketIds = Object.keys(this.connectedUsers)
      .filter((key) => this.connectedUsers[key] === userId)
      .map((key) => key);

    return socketIds.length === 0 ? null : socketIds;
  }

  async broadcastUserOnlineOrOffline(userId: string, offline = false) {
    const matches = await this.matchesService.getAllMatches(userId);
    const matchIds = matches.map((match) =>
      match.matchId === userId ? match.initiatorId : match.matchId,
    );

    const receivedMatchRequests =
      await this.matchesService.getReceivedMatchRequests(userId);
    const matchRequestsIds = receivedMatchRequests.map(
      (matchRequest) => matchRequest.recipientId,
    );

    const userMatchesAndMatchRequests = matchIds.concat(matchRequestsIds);

    // Let all user matches and received match requests know that the user is online
    userMatchesAndMatchRequests.forEach((userId) => {
      const socketIds = this.getUserSocketIds(userId);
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
