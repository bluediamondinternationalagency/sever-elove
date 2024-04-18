import { Module } from '@nestjs/common';
import { MatchesModule } from '../matches/matches.module';
import { PrismaModule } from '../prisma/prisma.module';
import { RecommendationsController } from './recommendations.controller';
import { RecommendationsService } from './recommendations.service';

@Module({
  providers: [RecommendationsService],
  controllers: [RecommendationsController],
  imports: [PrismaModule, MatchesModule],
})
export class RecommendationsModule {}
