import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Chat } from './chat.schema';
import { MessageDto } from './message.dto';
import { Message } from './message.schema';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Chat.name) private readonly chatModel: Model<Chat>,
    @InjectModel(Message.name) private readonly messageModel: Model<Message>,
  ) {}

  async sendMessage(messageDto: MessageDto): Promise<Chat | null> {
    const { senderId, recipientId, ...message } = messageDto;
    try {
      const existingChat = await this.chatModel.findOne({
        senderId,
        recipientId,
      });

      const newMessage = await this.messageModel.create(message);

      if (existingChat) {
        existingChat.messages.push(newMessage);
        await existingChat.save();
        return existingChat;
      }

      const newChat = new this.chatModel({
        senderId,
        recipientId,
        messages: [message],
      });
      return await newChat.save();
    } catch (error) {
      console.error('Error sending message:', error);
      return null; // Handle error appropriately (e.g., throw specific exception)
    }
  }

  async getMessages(
    senderId: string,
    recipientId: string,
  ): Promise<Chat | null> {
    return await this.chatModel.findOne({ senderId, recipientId });
  }

  async markMessageReceived(
    chatId: string,
    messageId: string,
  ): Promise<boolean> {
    try {
      const chat = await this.chatModel.findById(chatId);
      if (!chat) {
        return false;
      }

      const messageIndex = chat.messages.findIndex(
        (message) => message._id.toString() === messageId,
      );
      if (messageIndex === -1) {
        return false;
      }

      chat.messages[messageIndex].received = true;
      await chat.save();
      return true;
    } catch (error) {
      console.error('Error marking message received:', error);
      return false; // Handle error appropriately
    }
  }

  async markMessageViewed(chatId: string, messageId: string): Promise<boolean> {
    try {
      const chat = await this.chatModel.findById(chatId);
      if (!chat) {
        return false;
      }

      const messageIndex = chat.messages.findIndex(
        (message) => message._id.toString() === messageId,
      );
      if (messageIndex === -1) {
        return false;
      }

      chat.messages[messageIndex].viewed = true;
      await chat.save();
      return true;
    } catch (error) {
      console.error('Error marking message viewed:', error);
      return false; // Handle error appropriately
    }
  }
}
