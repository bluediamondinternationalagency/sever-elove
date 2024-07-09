import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { AdminsController } from './admins.controller';
import { AdminService } from './admins.service';

@Module({
  providers: [AdminService],
  controllers: [AdminsController],
  imports: [PrismaModule],
})
export class AdminsModule {}
