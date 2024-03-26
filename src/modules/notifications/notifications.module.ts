import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';

@Module({
  providers: [NotificationsService],
  exports: [NotificationsService],
  imports: [PrismaModule],
  controllers: [NotificationsController],
})
export class NotificationsModule {}
