import { Process, Processor } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { Job } from 'bull';
import { ChatGateway } from './chat.gateway';
import { Message } from './schema/message.schema';

@Injectable()
@Processor('undelivered-messages')
export class UndeliveredMessagesProcessor {
  constructor(private readonly chatGateway: ChatGateway) {}

  @Process('undelivered-message')
  async handleUndeliveredMessage(
    job: Job<{
      senderId: string;
      message: Message;
      chatId: string;
    }>,
  ) {
    const { senderId, message, chatId } = job.data;

    try {
      const action = () => {
        const recipientSocketId = Object.keys(
          this.chatGateway.connectedUsers,
        ).find(
          (key) => this.chatGateway.connectedUsers[key] === message.recipientId,
        );
        if (!recipientSocketId) throw new Error('Recipient not online');

        this.chatGateway.server
          .to(recipientSocketId)
          .emit('receiveMessage', message);
        this.chatGateway.server
          .to(senderId)
          .emit('messageDelivered', { chatId, messageId: message._id });
      };

      return retryAsyncAction<void>(action, 50, 10000);
    } catch (error) {
      console.error(`Error delivering message: ${error.message}`);
    }
  }
}

async function retryAsyncAction<T>(
  action: () => T | Promise<T>,
  maxRetries: number = 3,
  retryDelay: number = 5000,
): Promise<T> {
  try {
    return await action();
  } catch (error) {
    if (maxRetries <= 0) {
      throw error;
    }

    console.log(`Retrying action in ${retryDelay / 1000} seconds...`);
    return new Promise((resolve, reject) => {
      setTimeout(async () => {
        try {
          resolve(await retryAsyncAction(action, maxRetries - 1, retryDelay));
        } catch (retryError) {
          reject(retryError);
        }
      }, retryDelay);
    });
  }
}
