import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { RecommendationsController } from './recommendations.controller';
import { RecommendationsService } from './recommendations.service';

@Module({
  providers: [RecommendationsService],
  controllers: [RecommendationsController],
  imports: [PrismaModule],
})
export class RecommendationsModule {}
