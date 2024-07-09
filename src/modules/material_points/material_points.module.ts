import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { MaterialPointsController } from './material_points.controller';
import { MaterialPointsService } from './material_points.service';

@Module({
  providers: [MaterialPointsService],
  controllers: [MaterialPointsController],
  exports: [MaterialPointsService],
  imports: [PrismaModule],
})
export class MaterialPointsModule {}
