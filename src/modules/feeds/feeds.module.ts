import { Module } from '@nestjs/common';
import { AdminsModule } from '../admins/admins.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module';
import { FeedsController } from './feeds.controller';
import { FeedsService } from './feeds.service';

@Module({
  controllers: [FeedsController],
  providers: [FeedsService],
  imports: [PrismaModule, AdminsModule, UsersModule, NotificationsModule],
})
export class FeedsModule {}
