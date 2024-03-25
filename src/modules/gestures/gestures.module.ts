import { Module } from '@nestjs/common';
import { GesturesService } from './gestures.service';
import { GesturesController } from './gestures.controller';

@Module({
  providers: [GesturesService],
  controllers: [GesturesController]
})
export class GesturesModule {}
