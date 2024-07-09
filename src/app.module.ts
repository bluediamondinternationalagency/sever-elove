import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AdminsModule } from './modules/admins/admins.module';
import { AuthModule } from './modules/auth/auth.module';
import { AccessRestrictionGuard } from './modules/auth/guards/auth.guard';
import { ChallengesInterceptor } from './modules/challenges/challenges.interceptor';
import { ChallengesModule } from './modules/challenges/challenges.module';
import { ChatModule } from './modules/chat/chat.module';
import { CrushesModule } from './modules/crushes/crushes.module';
import { EmailModule } from './modules/email/email.module';
import { FeedsModule } from './modules/feeds/feeds.module';
import { FinancesModule } from './modules/finances/finances.module';
import { GesturesModule } from './modules/gestures/gestures.module';
import { MatchesModule } from './modules/matches/matches.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { RecommendationsModule } from './modules/recommendations/recommendations.module';
import { RedisModule } from './modules/redis/redis.module';
import { RedisService } from './modules/redis/redis.service';
import { SmsModule } from './modules/sms/sms.module';
import { StoreModule } from './modules/store/store.module';
import { UploadModule } from './modules/upload/upload.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    // External Modules
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_AUTH_TOKEN_SECRET,
      signOptions: { expiresIn: '30d' },
    }),
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST,
        port: Number(process.env.REDIS_PORT),
        password: process.env.REDIS_PASSWORD,
      },
    }),
    MongooseModule.forRoot(process.env.MONGODB_URL),
    ScheduleModule.forRoot(),

    // Internal Modules
    AuthModule,
    GesturesModule,
    UsersModule,
    RedisModule,
    UploadModule,
    SmsModule,
    EmailModule,
    RecommendationsModule,
    ChatModule,
    NotificationsModule,
    MatchesModule,
    CrushesModule,
    StoreModule,
    FinancesModule,
    FeedsModule,
    AdminsModule,
    ChallengesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    RedisService,
    {
      provide: APP_GUARD,
      useClass: AccessRestrictionGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ChallengesInterceptor,
    },
  ],
})
export class AppModule {}
