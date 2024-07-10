import { Module } from '@nestjs/common';
import { EmailModule } from '../email/email.module';
import { GesturesModule } from '../gestures/gestures.module';
import { PrismaModule } from '../prisma/prisma.module';
import { RedisModule } from '../redis/redis.module';
import { SmsModule } from '../sms/sms.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService],
  imports: [PrismaModule, RedisModule, SmsModule, EmailModule, GesturesModule],
})
export class AuthModule {}
