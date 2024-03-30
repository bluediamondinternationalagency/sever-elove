import { Module } from '@nestjs/common';
import { MatchesModule } from '../matches/matches.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { PrismaModule } from '../prisma/prisma.module';
import { GesturesController } from './gestures.controller';
import { GesturesService } from './gestures.service';
import { UsersModule } from '../users/users.module';

@Module({
  providers: [GesturesService],
  controllers: [GesturesController],
  imports: [UsersModule, PrismaModule, MatchesModule, NotificationsModule],
})
export class GesturesModule {}
