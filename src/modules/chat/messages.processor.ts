import { Process, Processor } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { Job } from 'bull';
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
export class MessagesProcessor {
  constructor(
    private readonly chatGateway: ChatGateway,
    private readonly chatService: ChatService,
  ) {}

  @Process('userOnline')
  async handleUserOnline(job: Job<{ userId: string }>) {
    if (this.chatGateway.getUserSocketIds(job.data.userId)?.length > 1) return;

    await this.broadcastUserOnlineOrOffline(job.data.userId);
  }

  @Process('userOffline')
  async handleUserOffline(job: Job<{ userId: string }>) {
    if (this.chatGateway.getUserSocketIds(job.data.userId)) return;

    await this.broadcastUserOnlineOrOffline(job.data.userId, true);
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

        const recipientSocketIds = this.chatGateway.getUserSocketIds(
          message.recipientId,
        );
        if (!recipientSocketIds) throw new Error('Recipient not online');

        message.received = true;

        // Send message to recipient
        recipientSocketIds.forEach((recipientSocketId) => {
          this.emitMessageReceived({
            recipientSocketId,
            message,
          });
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

      return retryAsyncAction<void>(action, 5000, 5000, 'broadcasting message');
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
        const senderSocketIds = this.chatGateway.getUserSocketIds(senderId);
        if (!senderSocketIds) {
          throw new Error('Recipient not online');
        } else {
          // Inform sender that message has been viewed
          senderSocketIds.forEach((senderSocketId) => {
            this.emitMessageSent({
              recipientSocketId: senderSocketId,
              payload,
            });
          });
        }
      };

      return retryAsyncAction<void>(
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
        const senderSocketIds = this.chatGateway.getUserSocketIds(senderId);
        if (!senderSocketIds) {
          throw new Error('Recipient not online');
        } else {
          // Inform sender that message has been delivered
          senderSocketIds.forEach((senderSocketId) => {
            this.emitMessageDelivered({
              recipientSocketId: senderSocketId,
              payload,
            });
          });
        }
      };

      return retryAsyncAction<void>(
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
        const senderSocketIds = this.chatGateway.getUserSocketIds(senderId);
        if (!senderSocketIds) {
          throw new Error('Recipient not online');
        } else {
          // Inform sender that message has been delivered
          senderSocketIds.forEach((senderSocketId) => {
            this.emitMessageViewed({
              recipientSocketId: senderSocketId,
              payload,
            });
          });
        }
      };

      return retryAsyncAction<void>(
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
        const senderSocketIds = this.chatGateway.getUserSocketIds(senderId);
        if (!senderSocketIds) {
          throw new Error('Recipient not online');
        } else {
          // Inform sender that message has been viewed
          senderSocketIds.forEach((senderSocketId) => {
            messageIds.forEach((messageId) =>
              this.emitMessageViewed({
                recipientSocketId: senderSocketId,
                payload: { matchId, messageId },
              }),
            );
          });
        }
      };

      return retryAsyncAction<void>(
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
      const socketIds = this.chatGateway.getUserSocketIds(matchId);
      if (socketIds) {
        socketIds.forEach((socketId) => {
          this.chatGateway.server
            .to(socketId)
            .emit(offline ? 'userOffline' : 'userOnline', userId);
        });
      }
    });
  }
}

async function retryAsyncAction<T>(
  action: () => T | Promise<T>,
  maxRetries: number = 3,
  retryDelay: number = 5000,
  name?: string,
): Promise<T> {
  try {
    return await action();
  } catch (error) {
    if (maxRetries <= 0) {
      throw error;
    }

    console.log(
      `Retrying ${name || 'action'} in ${retryDelay / 1000} seconds...`,
    );
    return new Promise((resolve, reject) => {
      setTimeout(async () => {
        try {
          resolve(
            await retryAsyncAction(action, maxRetries - 1, retryDelay, name),
          );
        } catch (retryError) {
          console.log(
            `Retrying ${name || 'action'} failed: ${retryError.message}`,
          );
          reject(retryError);
        }
      }, retryDelay);
    });
  }
}
