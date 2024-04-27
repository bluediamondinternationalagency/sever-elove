import { Process, Processor } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { Job } from 'bull';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';

@Injectable()
@Processor('undelivered-messages')
export class UndeliveredMessagesProcessor {
  constructor(
    private readonly chatGateway: ChatGateway,
    private readonly chatService: ChatService,
  ) {}

  @Process('undelivered-message')
  async handleUndeliveredMessage(
    job: Job<{
      senderId: string;
      messageId: string;
      chatId: string;
    }>,
  ) {
    const { senderId, messageId, chatId } = job.data;

    try {
      const action = async () => {
        const message = await this.chatService.getMessageById(messageId);
        if (!message) return;

        const recipientSocketIds = Object.keys(this.chatGateway.connectedUsers)
          .filter(
            (key) =>
              this.chatGateway.connectedUsers[key] === message.recipientId,
          )
          .map((key) => key);
        if (recipientSocketIds.length === 0)
          throw new Error('Recipient not online');

        message.received = true;

        recipientSocketIds.forEach((recipientSocketId) => {
          this.chatGateway.server
            .to(recipientSocketId)
            .emit('messageReceived', message);
        });

        await this.chatService.markMessageReceived(
          message.recipientId,
          message._id,
        );
        this.chatGateway.server
          .to(senderId)
          .emit('messageDelivered', { chatId, messageId: message._id });
      };

      return retryAsyncAction<void>(action, 5000, 5000);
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
