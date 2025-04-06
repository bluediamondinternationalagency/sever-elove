import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MatchesModule } from '../matches/matches.module';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module';
import { ChatController } from './chat.controller';
import { ChatGateway } from './chat.gateway';
import { ChatProcessor } from './chat.processor';
import { ChatService } from './chat.service';
import { Chat, ChatSchema } from './schema/chat.schema';
import { Message, MessageSchema } from './schema/message.schema';

@Module({
  providers: [ChatService, ChatGateway, ChatProcessor],
  controllers: [ChatController],
  imports: [
    UsersModule,
    MatchesModule,
    PrismaModule,
    BullModule.registerQueue({
      name: 'chat',
      defaultJobOptions: {
        attempts: 50000,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
        removeOnComplete: true,
      },
    }),
    MongooseModule.forFeature([
      { name: Message.name, schema: MessageSchema },
      { name: Chat.name, schema: ChatSchema },
    ]),
  ],
  exports: [ChatService],
})
export class ChatModule {}
