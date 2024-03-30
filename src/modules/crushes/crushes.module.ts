import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module';
import { CrushesController } from './crushes.controller';
import { CrushesService } from './crushes.service';

@Module({
  providers: [CrushesService],
  controllers: [CrushesController],
  imports: [PrismaModule, UsersModule],
})
export class CrushesModule {}
