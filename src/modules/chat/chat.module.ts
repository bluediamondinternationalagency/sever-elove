import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MatchesModule } from '../matches/matches.module';
import { UsersModule } from '../users/users.module';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';
import { Chat, ChatSchema } from './schema/chat.schema';
import { Message, MessageSchema } from './schema/message.schema';
import { UndeliveredMessagesProcessor } from './undelivered-messages.processor';

@Module({
  providers: [ChatService, ChatGateway, UndeliveredMessagesProcessor],
  imports: [
    UsersModule,
    MatchesModule,
    BullModule.registerQueue({
      name: 'undelivered-messages',
      // limiter: {
      //   groupKey: 'recipientId',
      //   max: 0,
      //   duration: 0,
      // },
      defaultJobOptions: {
        removeOnComplete: true,
      },
    }),
    MongooseModule.forFeature([
      { name: Message.name, schema: MessageSchema },
      { name: Chat.name, schema: ChatSchema },
    ]),
  ],
})
export class ChatModule {}
