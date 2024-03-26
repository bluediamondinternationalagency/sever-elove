import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { MatchesController } from './matches.controller';
import { MatchesService } from './matches.service';

@Module({
  providers: [MatchesService],
  controllers: [MatchesController],
  imports: [PrismaModule],
  exports: [MatchesService],
})
export class MatchesModule {}
