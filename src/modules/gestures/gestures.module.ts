import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { GesturesController } from './gestures.controller';
import { GesturesService } from './gestures.service';

@Module({
  providers: [GesturesService],
  controllers: [GesturesController],
  imports: [PrismaModule],
})
export class GesturesModule {}
