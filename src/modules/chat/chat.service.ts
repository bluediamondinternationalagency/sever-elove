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

  async getMessageById(id: string): Promise<Message | null> {
    return this.messageModel.findOne({ _id: id });
  }

  async sendMessage(
    senderId: string,
    messageDto: MessageDto,
  ): Promise<{ chat: Chat; message: Message } | null> {
    const { recipientId, ...messageData } = messageDto;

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

    let chat: Chat;
    try {
      chat = await this.chatModel.findOne({
        participants: { $all: [senderId, recipientId] },
      });

      const message = await this.messageModel.create({
        ...messageData,
        senderId,
        recipientId,
        timestamp: new Date(),
      });

      if (chat) {
        chat.messages.push(message);
      } else {
        chat = new this.chatModel({
          participants: [senderId, recipientId],
          messages: [message],
        });
      }

      await chat.save();

      return { chat, message };
    } catch (error) {
      console.error('Error sending message:', error);
      return null; // Handle error appropriately (e.g., throw specific exception)
    }
  }

  async markMessageReceived(
    userId: string,
    messageId: string,
  ): Promise<Message> {
    try {
      const message = await this.messageModel.findById(messageId);
      if (!message) {
        throw new Error('Message not found');
      }

      if (message.recipientId !== userId) {
        throw new Error(
          'Only the recipient of a message can mark it as received',
        );
      }

      message.received = true;
      await message.save();
      return message;
    } catch (error) {
      console.error('Error marking message received:', error);
      throw error;
    }
  }

  async markMessageViewed(userId: string, messageId: string): Promise<Message> {
    try {
      const message = await this.messageModel.findById(messageId);
      if (!message) {
        throw new Error('Message not found');
      }

      if (message.recipientId !== userId) {
        throw new Error(
          'Only the recipient of a message can mark it as viewed',
        );
      }

      message.viewed = true;
      await message.save();
      return message;
    } catch (error) {
      console.error('Error marking message viewed:', error);
      throw error;
    }
  }
}
