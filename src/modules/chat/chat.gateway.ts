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
import { ChatService } from './chat.service';
import { MessageDto, messageDtoValidationSchema } from './dto/message.dto';
import { WsGuard } from './guards/chat.guard';

@WebSocketGateway(5001)
@UseGuards(WsGuard)
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  // TODO: Implement queueing of messages that were not delivered
  // TODO: Implement message delivery and viewed status tracking
  // TODO: Implement encryption of messages

  @WebSocketServer() server: Server;
  connectedUsers: { [userId: string]: string } = {};

  constructor(
    private readonly chatService: ChatService,
    private readonly jwtService: JwtService,
    @InjectQueue('undelivered-messages') readonly queue: Queue,
  ) {}

  async handleConnection(client: Socket) {
    console.log(client.handshake.headers);
    console.log(client.handshake.auth);
    const token = this.extractTokenFromClient(client);
    if (!token) {
      this.server.to(client.id).emit('error', 'No token provided');
      client.disconnect();
    }
    try {
      const payload = await this.jwtService.verifyAsync(token);
      this.connectedUsers[client.id] = payload.id;
    } catch {
      this.server
        .to(client.id)
        .emit('error', 'Malformed or expired token provided');
    }
  }

  handleDisconnect(client: Socket) {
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

      const { chat, message } = await this.chatService.sendMessage(
        this.connectedUsers[client.id],
        messageDto,
      );

      // Send message to recipient
      await this.queue.add('undelivered-message', {
        senderId: client.id,
        messageId: message._id,
        chatId: chat._id,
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
    { chatId, messageId }: { chatId: string; messageId: string },
  ) {
    try {
      const message = await this.chatService.markMessageViewed(
        this.connectedUsers[client.id],
        messageId,
      );
      this.server
        .to(message.senderId)
        .emit('messageViewed', { chatId, messageId });
    } catch (err) {
      // Send error message to user
      this.server.to(client.id).emit('error', { message: err.message });
    }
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
