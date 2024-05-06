import { Module } from '@nestjs/common';
import { MatchesModule } from '../matches/matches.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { PrismaModule } from '../prisma/prisma.module';
import { RecommendationsController } from './recommendations.controller';
import { RecommendationsService } from './recommendations.service';

@Module({
  providers: [RecommendationsService],
  controllers: [RecommendationsController],
  imports: [PrismaModule, MatchesModule, NotificationsModule],
})
export class RecommendationsModule {}
