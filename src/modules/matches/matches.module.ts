import { Module } from '@nestjs/common';
import { MatchesController } from './matches.controller';
import { MatchesService } from './matches.service';

@Module({
  providers: [MatchesService],
  controllers: [MatchesController],
})
export class MatchesModule {}
