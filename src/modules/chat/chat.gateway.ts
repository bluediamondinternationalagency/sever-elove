import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { MessageDto } from './message.dto';

@WebSocketGateway({ path: 'chat' })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  // TODO: Implement queueing of messages that were not delivered
  // TODO: Implement message delivery status tracking
  // TODO: Error handling
  // TODO: Implement encryption of messages

  @WebSocketServer() server: Server;
  connectedUsers: { [userId: string]: string } = {};

  constructor(private readonly chatService: ChatService) {}

  handleConnection(client: Socket, ...data: any[]) {
    console.log('Connection');
    console.log(data);

    // Store connected user ID and socket ID
    this.connectedUsers[client.handshake.auth.userId] = client.id;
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

  @SubscribeMessage('sendMessage')
  async handleSendMessage(client: Socket, messageDto: MessageDto) {
    try {
      const chat = await this.chatService.sendMessage(messageDto);
      const recipientSocketId = this.connectedUsers[messageDto.recipientId];
      if (recipientSocketId) {
        this.server.to(recipientSocketId).emit('receiveMessage', chat);
      } else {
        console.warn('Recipient not connected, message cannot be delivered');
        // Consider implementing logic to handle undelivered messages (e.g., queue them)
      }
    } catch (error) {
      console.error('Error sending message:', error);
      throw new WsException('Message sending failed'); // Throw a custom exception for client handling
    }
  }

  @SubscribeMessage('markMessageReceived')
  async handleMarkMessageReceived(
    client: Socket,
    { chatId, messageId }: { chatId: string; messageId: string },
  ) {
    try {
      const success = await this.chatService.markMessageReceived(
        chatId,
        messageId,
      );
      if (success) {
        // Emit event to sender to update message status (optional)
      }
    } catch (error) {
      console.error('Error marking message received:', error);
      throw new WsException('Failed to mark message received'); // Throw a custom exception
    }
  }

  @SubscribeMessage('markMessageViewed')
  async handleMarkMessageViewed(
    client: Socket,
    { chatId, messageId }: { chatId: string; messageId: string },
  ) {
    try {
      const success = await this.chatService.markMessageViewed(
        chatId,
        messageId,
      );
      if (success) {
        // Emit event to sender to update message status (optional)
      }
    } catch (error) {
      console.error('Error marking message viewed:', error);
      throw new WsException('Failed to mark message viewed'); // Throw a custom exception
    }
  }
}
