import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { WsException } from '@nestjs/websockets';
import mongoose, { Model } from 'mongoose';
import { MatchesService } from '../matches/matches.service';
import { UsersService } from '../users/users.service';
import { MessageDto } from './dto/message.dto';
import { Chat } from './schema/chat.schema';
import { Message } from './schema/message.schema';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Chat.name) private readonly chatModel: Model<Chat>,
    @InjectModel(Message.name) private readonly messageModel: Model<Message>,
    private readonly usersService: UsersService,
    private readonly matchesService: MatchesService,
    private readonly prismaService: PrismaService,
  ) {}

  async getChatById(id: string): Promise<Chat | null> {
    return this.chatModel.findOne({ _id: id });
  }

  async getMessagesByMatch(
    matchId: string,
    userId: string,
  ): Promise<Message[]> {
    const match = await this.matchesService.getMatchById(matchId);
    if (!match) throw new NotFoundException('Match not found');

    if (match.initiatorId !== userId && match.matchId !== userId) {
      throw new UnauthorizedException('Unauthorized access');
    }

    const chat = await this.chatModel.findOne({ matchId });

    // Get all messages in chat
    if (chat) {
      const messages = await this.messageModel
        .find({ chatId: chat._id })
        .sort({ createdAt: 1 });
      return messages;
    } else return [];
  }

  async getMessageById(id: string): Promise<Message | null> {
    return this.messageModel.findOne({ _id: id });
  }

  async getUserMatchesAndMatchRequestsIds(userId: string): Promise<string[]> {
    const matches = await this.matchesService.getAllMatches(userId);
    const matchIds = matches.map((match) =>
      match.matchId === userId ? match.initiatorId : match.matchId,
    );

    const receivedMatchRequests =
      await this.matchesService.getReceivedMatchRequests(userId);
    const matchRequestsIds = receivedMatchRequests.map(
      (matchRequest) => matchRequest.senderId,
    );

    return matchIds.concat(matchRequestsIds);
  }

  async sendMessage(
    senderId: string,
    messageDto: MessageDto,
  ): Promise<Message> {
    const { recipientId, ...messageData } = messageDto;

    // Check if either user has blocked the other
    const blockExists = await this.prismaService.user.findFirst({
      where: {
        OR: [
          // Check if sender has blocked recipient
          {
            id: senderId,
            blockedUsers: {
              some: { id: recipientId },
            },
          },
          // Check if recipient has blocked sender
          {
            id: recipientId,
            blockedUsers: {
              some: { id: senderId },
            },
          },
        ],
      },
    });

    if (blockExists) {
      throw new WsException('Cannot send messages to blocked users');
    }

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

    let chat: Chat | null;
    try {
      chat = await this.chatModel.findOne({
        matchId: match.id,
      });

      if (!chat) {
        chat = new this.chatModel({
          matchId: match.id,
          participants: [senderId, recipientId],
          messages: [],
        });
      }

      const message = await this.messageModel.create({
        ...messageData,
        senderId,
        recipientId,
        chatId: chat.id,
        matchId: match.id,
        timestamp: Date.now(),
      });

      chat.messages.push(message);

      await chat.save();

      return message;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  async markMessageReceived(
    userId: string,
    messageId: string,
  ): Promise<Message> {
    try {
      // Ensure messageId is a valid ObjectId
      if (!mongoose.Types.ObjectId.isValid(messageId)) {
        throw new Error('Invalid message ID');
      }

      const message = await this.messageModel.findById(messageId);
      if (!message) {
        throw new Error('Message not found');
      }

      if (message.recipientId !== userId) {
        throw new Error(
          'Only the recipient of a message can mark it as received',
        );
      }

      if (message.received) {
        throw new Error('Message has already been marked as received');
      }

      message.received = true;
      await message.save();
      return message;
    } catch (error) {
      console.error('Error marking message received:', error);
      throw error;
    }
  }

  async markMessageViewed(
    userId: string,
    messageId: string,
  ): Promise<Message | null> {
    try {
      // Ensure messageId is a valid ObjectId
      if (!mongoose.Types.ObjectId.isValid(messageId)) {
        throw new Error('Invalid message ID');
      }

      const message = await this.messageModel.findById(messageId);
      if (!message) {
        throw new Error('Message not found');
      }

      if (message.recipientId !== userId) {
        throw new Error(
          'Only the recipient of a message can mark it as viewed',
        );
      }

      if (!message.received) {
        throw new Error(
          'Only messages that have been received can be marked as viewed',
        );
      }

      if (message.viewed) {
        return null;
      }

      message.viewed = true;
      await message.save();

      return message;
    } catch (error) {
      console.error('Error marking message viewed:', error);
      throw error;
    }
  }

  async markMessagesViewed(
    userId: string,
    messageIds: string[],
  ): Promise<Message[]> {
    try {
      let messages = await this.messageModel
        .find({ _id: { $in: messageIds } })
        .exec();
      if (!messages) {
        throw new Error('Messages not found');
      }

      if (messages.some((message) => message.recipientId !== userId)) {
        throw new Error(
          'Only the recipient of a message can mark it as viewed',
        );
      }

      if (messages.some((message) => message.received !== true)) {
        throw new Error(
          'Only messages that have been received can be marked as viewed',
        );
      }

      messages = messages.filter((message) => !message.viewed);

      // Ensure the recipient id of each message is the same
      const recipientIds = messages.map((message) => message.recipientId);
      if (new Set(recipientIds).size > 1) {
        throw new Error(
          'Only messages belonging to the same chat can be updated at once',
        );
      }

      return Promise.all(
        messages.map(async (message) => {
          message.viewed = true;
          await message.save();
          return message;
        }),
      );
    } catch (error) {
      console.error('Error marking messages viewed:', error);
      throw error;
    }
  }
}
