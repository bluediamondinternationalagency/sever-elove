import { Module } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module';
import { ChallengesController } from './challenges.controller';
import { ChallengesService } from './challenges.service';

@Module({
  providers: [ChallengesService],
  controllers: [ChallengesController],
  imports: [DiscoveryModule, PrismaModule, UsersModule],
})
export class ChallengesModule {}
