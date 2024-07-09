import { Module } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { MaterialPointsModule } from '../material_points/material_points.module';
import { PrismaModule } from '../prisma/prisma.module';
import { ChallengesController } from './challenges.controller';
import { ChallengesInterceptor } from './challenges.interceptor';
import { ChallengesService } from './challenges.service';

@Module({
  providers: [ChallengesService, ChallengesInterceptor],
  controllers: [ChallengesController],
  imports: [DiscoveryModule, PrismaModule, MaterialPointsModule],
  exports: [ChallengesService],
})
export class ChallengesModule {}
