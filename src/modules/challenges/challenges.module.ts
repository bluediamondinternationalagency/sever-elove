import { Module } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { MatchesModule } from '../matches/matches.module';
import { MaterialPointsModule } from '../material_points/material_points.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module';
import {
  ChallengesController,
  LeaderboardController,
} from './challenges.controller';
import { ChallengesInterceptor } from './challenges.interceptor';
import { ChallengesService, LeaderboardService } from './challenges.service';

@Module({
  providers: [ChallengesService, ChallengesInterceptor, LeaderboardService],
  controllers: [ChallengesController, LeaderboardController],
  imports: [
    DiscoveryModule,
    PrismaModule,
    MaterialPointsModule,
    UsersModule,
    NotificationsModule,
    MatchesModule,
  ],
  exports: [ChallengesService],
})
export class ChallengesModule {}
