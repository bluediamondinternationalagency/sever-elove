import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MatchesModule } from '../matches/matches.module';
import { UsersModule } from '../users/users.module';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';
import { Chat, ChatSchema } from './schema/chat.schema';
import { Message, MessageSchema } from './schema/message.schema';
import { MessagesProcessor } from './messages.processor';

@Module({
  providers: [ChatService, ChatGateway, MessagesProcessor],
  imports: [
    UsersModule,
    MatchesModule,
    BullModule.registerQueue({
      name: 'messages',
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
