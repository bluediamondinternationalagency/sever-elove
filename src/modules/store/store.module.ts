import { Module } from '@nestjs/common';
import { GesturesModule } from '../gestures/gestures.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { RedisModule } from '../redis/redis.module';
import { StoreController } from './store.controller';
import { StoreService } from './store.service';

@Module({
  controllers: [StoreController],
  providers: [StoreService],
  imports: [GesturesModule, NotificationsModule, RedisModule],
})
export class StoreModule {}
