import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { AdminsController } from './admins.controller';
import { AdminsService } from './admins.service';

@Module({
  providers: [AdminsService],
  exports: [AdminsService],
  controllers: [AdminsController],
  imports: [PrismaModule],
})
export class AdminsModule {}
