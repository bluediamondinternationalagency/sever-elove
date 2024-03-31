import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module';
import { PrismaModule } from '../prisma/prisma.module';
import { MatchesController } from './matches.controller';
import { MatchesService } from './matches.service';

@Module({
  providers: [MatchesService],
  controllers: [MatchesController],
  exports: [MatchesService],
  imports: [PrismaModule, NotificationsModule],
})
export class MatchesModule {}
