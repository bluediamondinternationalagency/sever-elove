import { Process, Processor } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { Job } from 'bull';
import { Message } from './schema/message.schema';

@Injectable()
@Processor('undelivered-messages')
export class UndeliveredMessagesProcessor {
  @Process('undelivered-message')
  async handleUndeliveredMessage(
    job: Job<{
      senderId: string;
      recipientId: string;
      message: Message;
    }>,
  ) {
    const { senderId, recipientId, message } = job.data;
    console.log(job.data);
    try {
      // attempt sending the message

      console.log(
        `Delivered message from ${senderId} to ${recipientId}: ${message}`,
      );
    } catch (error) {
      console.error(`Error delivering message: ${error.message}`);
      // Handle any errors (e.g., retry logic, logging, etc.)
    }
  }
}
