import { Process, Processor } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { Job } from 'bull';
import { BaseProcessor } from '../core/base.processor';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';
import { Message } from './schema/message.schema';

type ResponsePayload = { matchId: string; messageId: string };
type MessageSentResponsePayload = { tempId: string } & ResponsePayload;

type EmitParams = {
  recipientSocketId: string;
  payload: ResponsePayload;
};
type EmitMessageSentParams = {
  recipientSocketId: string;
  payload: MessageSentResponsePayload;
};
type EmitMessageReceivedParams = {
  recipientSocketId: string;
  message: Message;
};

@Injectable()
@Processor('messages')
export class MessagesProcessor extends BaseProcessor {
  constructor(
    private readonly chatGateway: ChatGateway,
    private readonly chatService: ChatService,
  ) {
    super();
  }

  @Process('userOnline')
  async handleUserOnline(job: Job<{ userId: string }>) {
    await this.broadcastUserOnlineOrOffline(job.data.userId);
  }

  @Process('userOffline')
  async handleUserOffline(job: Job<{ userId: string }>) {
    await this.broadcastUserOnlineOrOffline(job.data.userId, true);
  }

  @Process('requestPublicKey')
  async requestPublicKey(
    job: Job<{
      senderId: string;
      recipientId: string;
    }>,
  ) {
    const { senderId, recipientId } = job.data;

    try {
      const action = async () => {
        const recipientSocketId = this.chatGateway.getUserSocketId(recipientId);
        if (!recipientSocketId) {
          throw new Error('Recipient not online');
        } else {
          this.chatGateway.server
            .to(recipientSocketId)
            .emit('publicKeyRequest', {
              senderId,
            });
        }
      };

      return this.retryAsyncAction<void>(
        action,
        5000,
        5000,
        'requesting public key',
      );
    } catch (error) {
      console.error(`Error requesting public key: ${error.message}`);
    }
  }

  @Process('sendPublicKey')
  async sendPublicKey(
    job: Job<{
      senderId: string;
      publicKey: string;
      recipientId: string;
    }>,
  ) {
    const { senderId, publicKey, recipientId } = job.data;

    try {
      const action = async () => {
        const recipientSocketId = this.chatGateway.getUserSocketId(recipientId);
        if (!recipientSocketId) {
          throw new Error('Recipient not online');
        } else {
          this.chatGateway.server.to(recipientSocketId).emit('publicKey', {
            senderId,
            publicKey: publicKey,
          });
        }
      };

      return this.retryAsyncAction<void>(
        action,
        5000,
        5000,
        'sending public key',
      );
    } catch (error) {
      console.error(`Error sending public key: ${error.message}`);
    }
  }

  @Process('message')
  async handleMessage(
    job: Job<{
      senderId: string;
      messageId: string;
    }>,
  ) {
    const { senderId, messageId } = job.data;

    try {
      const action = async () => {
        const message = await this.chatService.getMessageById(messageId);
        if (!message) return;

        const recipientSocketId = this.chatGateway.getUserSocketId(
          message.recipientId,
        );
        if (!recipientSocketId) throw new Error('Recipient not online');

        message.received = true;

        // Send message to recipient
        this.emitMessageReceived({
          recipientSocketId,
          message,
        });

        await this.chatService.markMessageReceived(
          message.recipientId,
          message._id,
        );

        await this.chatGateway.queue.add('messageDelivered', {
          senderId,
          payload: {
            matchId: message.matchId,
            messageId: message._id,
          },
        });
      };

      return this.retryAsyncAction<void>(
        action,
        5000,
        5000,
        'broadcasting message',
      );
    } catch (error) {
      console.error(`Error delivering message: ${error.message}`);
    }
  }

  @Process('messageSent')
  async handleMessageSent(
    job: Job<{
      senderId: string;
      payload: { tempId: string; matchId: string; messageId: string };
    }>,
  ) {
    const { senderId, payload } = job.data;

    try {
      const action = async () => {
        const senderSocketId = this.chatGateway.getUserSocketId(senderId);
        if (!senderSocketId) {
          throw new Error('Recipient not online');
        } else {
          // Inform sender that message has been viewed
          this.emitMessageSent({
            recipientSocketId: senderSocketId,
            payload,
          });
        }
      };

      return this.retryAsyncAction<void>(
        action,
        5000,
        5000,
        'broadcasting sent message',
      );
    } catch (error) {
      console.error(`Error informing sender of sent message: ${error.message}`);
    }
  }

  @Process('messageDelivered')
  async handleMessageDelivered(
    job: Job<{
      senderId: string;
      payload: { matchId: string; messageId: string };
    }>,
  ) {
    const { senderId, payload } = job.data;

    try {
      const action = async () => {
        const senderSocketId = this.chatGateway.getUserSocketId(senderId);
        if (!senderSocketId) {
          throw new Error('Recipient not online');
        } else {
          // Inform sender that message has been delivered
          this.emitMessageDelivered({
            recipientSocketId: senderSocketId,
            payload,
          });
        }
      };

      return this.retryAsyncAction<void>(
        action,
        5000,
        5000,
        'broadcasting delivered message',
      );
    } catch (error) {
      console.error(
        `Error informing sender of delivered message: ${error.message}`,
      );
    }
  }

  @Process('messageViewed')
  async handleMessageViewed(
    job: Job<{
      senderId: string;
      payload: { matchId: string; messageId: string };
    }>,
  ) {
    const { senderId, payload } = job.data;

    try {
      const action = async () => {
        const senderSocketId = this.chatGateway.getUserSocketId(senderId);
        if (!senderSocketId) {
          throw new Error('Recipient not online');
        } else {
          // Inform sender that message has been delivered
          this.emitMessageViewed({
            recipientSocketId: senderSocketId,
            payload,
          });
        }
      };

      return this.retryAsyncAction<void>(
        action,
        5000,
        5000,
        'broadcasting viewed message',
      );
    } catch (error) {
      console.error(
        `Error informing sender of viewed message: ${error.message}`,
      );
    }
  }

  @Process('messagesViewed')
  async handleMessagesViewed(
    job: Job<{
      senderId: string;
      payload: { matchId: string; messageIds: string[] };
    }>,
  ) {
    const {
      senderId,
      payload: { matchId, messageIds },
    } = job.data;

    try {
      const action = async () => {
        const senderSocketId = this.chatGateway.getUserSocketId(senderId);
        if (!senderSocketId) {
          throw new Error('Recipient not online');
        } else {
          // Inform sender that message has been viewed
          messageIds.forEach((messageId) =>
            this.emitMessageViewed({
              recipientSocketId: senderSocketId,
              payload: { matchId, messageId },
            }),
          );
        }
      };

      return this.retryAsyncAction<void>(
        action,
        5000,
        5000,
        'broadcasting viewed messages',
      );
    } catch (error) {
      console.error(
        `Error informing sender of viewed messages: ${error.message}`,
      );
    }
  }

  private emitMessageSent({
    recipientSocketId,
    payload,
  }: EmitMessageSentParams) {
    this.chatGateway.server.to(recipientSocketId).emit('messageSent', payload);
  }

  private emitMessageViewed({ recipientSocketId, payload }: EmitParams) {
    this.chatGateway.server
      .to(recipientSocketId)
      .emit('messageViewed', payload);
  }

  private emitMessageDelivered({ recipientSocketId, payload }: EmitParams) {
    this.chatGateway.server
      .to(recipientSocketId)
      .emit('messageDelivered', payload);
  }

  private emitMessageReceived({
    recipientSocketId,
    message,
  }: EmitMessageReceivedParams) {
    this.chatGateway.server
      .to(recipientSocketId)
      .emit('messageReceived', message);
  }

  private async broadcastUserOnlineOrOffline(userId: string, offline = false) {
    const userMatchesAndMatchRequests =
      await this.chatService.getUserMatchesAndMatchRequestsIds(userId);

    // Let all user matches and received match requests know that the user is online
    userMatchesAndMatchRequests.forEach((matchId) => {
      const socketId = this.chatGateway.getUserSocketId(matchId);
      if (socketId) {
        this.chatGateway.server
          .to(socketId)
          .emit(offline ? 'userOffline' : 'userOnline', userId);
      }
    });
  }
}
