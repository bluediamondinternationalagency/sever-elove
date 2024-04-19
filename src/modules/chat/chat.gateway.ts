import { InjectQueue } from '@nestjs/bull';
import { UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { Queue } from 'bull';
import { IncomingHttpHeaders } from 'http';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { MessageDto, messageDtoValidationSchema } from './dto/message.dto';
import { WsGuard } from './guards/chat.guard';

@WebSocketGateway(5001, { namespace: '/chat' })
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

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async handleConnection(_client: Socket) {
    // const token = this.extractTokenFromHeaders(client.handshake.headers);
    // if (!token) {
    //   client.disconnect();
    //   throw new WsException('No token provided');
    // }
    // try {
    //   const payload = await this.jwtService.verifyAsync(token);
    //   this.connectedUsers[client.id] = payload.id;
    // } catch {
    //   throw new WsException('Malformed or expired token provided');
    // }
  }

  handleDisconnect(client: Socket) {
    // Remove disconnected user from map
    const userId = Object.keys(this.connectedUsers).find(
      (key) => this.connectedUsers[key] === client.id,
    );
    if (userId) {
      delete this.connectedUsers[userId];
    }
  }

  @UseGuards(WsGuard)
  @SubscribeMessage('sendMessage')
  async handleSendMessage(client: Socket, messageDto: MessageDto) {
    try {
      const senderId = this.connectedUsers[client.id];
      if (senderId === messageDto.recipientId)
        throw new WsException('Sending message to self is not permitted');

      // validate message dto
      const validation =
        await messageDtoValidationSchema.safeParseAsync(messageDto);
      if (validation.success === false) {
        console.log(validation.error.flatten().fieldErrors);
        throw new WsException({
          message: 'Validation Error',
          error: validation.error.flatten().fieldErrors,
        });
      }

      const { chat, message } = await this.chatService.sendMessage(
        this.connectedUsers[client.id],
        messageDto,
      );

      const recipientSocketId = Object.keys(this.connectedUsers).find(
        (key) => this.connectedUsers[key] === messageDto.recipientId,
      );
      if (recipientSocketId) {
        message.received = true;
        this.server.to(recipientSocketId).emit('receiveMessage', message);

        await this.chatService.markMessageReceived(
          message.recipientId,
          message._id,
        );
        this.server.to(client.id).emit('messageDelivered', {
          chatId: chat._id,
          messageId: message._id,
        });
      } else {
        console.warn('Recipient not connected, message cannot be delivered');

        await this.queue.add('undelivered-message', {
          senderId: client.id,
          messageId: message._id,
          chatId: chat._id,
        });

        // Append to array of undelivered messages for client
        // await this.queue.client.append(
        //   `undelivered-messages-${senderId}`,
        //   message._id,
        // );
      }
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

  private extractTokenFromHeaders(
    headers: IncomingHttpHeaders,
  ): string | undefined {
    // Extract token from Authorization header
    const [type, token] = headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
