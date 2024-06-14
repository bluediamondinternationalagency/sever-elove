import { Module } from '@nestjs/common';
import { FinancesModule } from '../finances/finances.module';
import { GesturesModule } from '../gestures/gestures.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { PrismaModule } from '../prisma/prisma.module';
import { RedisModule } from '../redis/redis.module';
import { StoreController } from './store.controller';
import { StoreService } from './store.service';

@Module({
  controllers: [StoreController],
  providers: [StoreService],
  imports: [
    GesturesModule,
    NotificationsModule,
    RedisModule,
    FinancesModule,
    PrismaModule,
  ],
})
export class StoreModule {}
