import { Module } from '@nestjs/common';
import { MatchesModule } from '../matches/matches.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module';
import { GesturesController } from './gestures.controller';
import { GesturesService } from './gestures.service';

@Module({
  providers: [GesturesService],
  exports: [GesturesService],
  controllers: [GesturesController],
  imports: [UsersModule, PrismaModule, MatchesModule, NotificationsModule],
})
export class GesturesModule {}
