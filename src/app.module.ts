import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { EmailModule } from './modules/email/email.module';
import { GesturesModule } from './modules/gestures/gestures.module';
import { RecommendationsModule } from './modules/recommendations/recommendations.module';
import { RedisModule } from './modules/redis/redis.module';
import { RedisService } from './modules/redis/redis.service';
import { SmsModule } from './modules/sms/sms.module';
import { UploadModule } from './modules/upload/upload.module';
import { UsersModule } from './modules/users/users.module';
import { ChatModule } from './modules/chat/chat.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { MatchesModule } from './modules/matches/matches.module';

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
  ],
  controllers: [AppController],
  providers: [AppService, RedisService],
})
export class AppModule {}
