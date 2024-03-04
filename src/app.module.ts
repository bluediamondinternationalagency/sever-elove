import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { GesturesModule } from './modules/gestures/gestures.module';
import { UsersModule } from './modules/users/users.module';
import { RedisService } from './modules/redis/redis.service';
import { RedisModule } from './modules/redis/redis.module';

@Module({
  imports: [
    // External Modules
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // Internal Modules
    AuthModule,
    GesturesModule,
    UsersModule,
    RedisModule,
  ],
  controllers: [AppController],
  providers: [AppService, RedisService],
})
export class AppModule {}
