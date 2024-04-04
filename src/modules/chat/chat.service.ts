import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { WsException } from '@nestjs/websockets';
import { Model } from 'mongoose';
import { MatchesService } from '../matches/matches.service';
import { UsersService } from '../users/users.service';
import { MessageDto } from './dto/message.dto';
import { Chat } from './schema/chat.schema';
import { Message } from './schema/message.schema';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Chat.name) private readonly chatModel: Model<Chat>,
    @InjectModel(Message.name) private readonly messageModel: Model<Message>,
    private readonly usersService: UsersService,
    private readonly matchesService: MatchesService,
  ) {}

  async sendMessage(
    senderId: string,
    messageDto: MessageDto,
  ): Promise<Message | null> {
    const { recipientId, ...message } = messageDto;

    // ensure recipient exists
    const recipient = await this.usersService.getUser(recipientId);
    if (!recipient) {
      throw new WsException('Recipient not found');
    }

    // ensure sender and recipient are matched
    const match = await this.matchesService.getMatchByPair(
      senderId,
      recipientId,
    );
    if (!match) {
      throw new WsException('Only matched users are allowed to chat');
    }

    try {
      const existingChat = await this.chatModel.findOne({
        participants: { $all: [senderId, recipientId] },
      });

      const newMessage = await this.messageModel.create({
        ...message,
        senderId,
        recipientId,
        timestamp: new Date(),
      });

      if (existingChat) {
        existingChat.messages.push(newMessage);
        await existingChat.save();
      } else {
        const newChat = new this.chatModel({
          participants: [senderId, recipientId],
          messages: [newMessage],
        });
        await newChat.save();
      }

      return newMessage;
    } catch (error) {
      console.error('Error sending message:', error);
      return null; // Handle error appropriately (e.g., throw specific exception)
    }
  }

  async getMessages(
    senderId: string,
    recipientId: string,
  ): Promise<Chat | null> {
    // ensure recipient exists
    const recipient = await this.usersService.getUser(recipientId);
    if (!recipient) {
      throw new WsException('Recipient not found');
    }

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
