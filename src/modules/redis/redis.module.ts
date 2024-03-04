import { Module } from '@nestjs/common';
import { RedisProvider } from './redis.provider';

@Module({
  providers: [RedisProvider()],
  exports: ['REDIS_PROVIDER'],
})
export class RedisModule {}
