import { Module } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { MaterialPointsModule } from '../material_points/material_points.module';
import { PrismaModule } from '../prisma/prisma.module';
import {
  ChallengesController,
  LeaderboardController,
} from './challenges.controller';
import { ChallengesInterceptor } from './challenges.interceptor';
import { ChallengesService, LeaderboardService } from './challenges.service';
import { UsersModule } from '../users/users.module';

@Module({
  providers: [ChallengesService, ChallengesInterceptor, LeaderboardService],
  controllers: [ChallengesController, LeaderboardController],
  imports: [DiscoveryModule, PrismaModule, MaterialPointsModule, UsersModule],
  exports: [ChallengesService],
})
export class ChallengesModule {}
