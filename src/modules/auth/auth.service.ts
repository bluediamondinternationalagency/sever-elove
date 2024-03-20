import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'src/lib/bcrypt';
import { generateRandomNumString } from 'src/utils/misc';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { SmsService } from '../sms/sms.service';
import { SignupWithPinDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly smsService: SmsService,
    private readonly redisService: RedisService,
    private readonly prismaService: PrismaService,
    private readonly jwtService: JwtService,
  ) {}
  async requestOtp(phoneNumber: string) {
    const otp = generateRandomNumString(6);
    await this.redisService.save(
      this.getOtpKey(phoneNumber, otp),
      undefined,
      600,
    );

    console.log(`Otp sent successfully to ${phoneNumber}`);
    await this.smsService.sendOtp(phoneNumber, otp);

    return {
      message: 'Otp sent successfully',
    };
  }

  async verifyOtp(phoneNumber: string, otp: string) {
    const otpKey = this.getOtpKey(phoneNumber, otp);

    const otpExists = await this.redisService.checkExists(otpKey);
    if (!otpExists) throw new BadRequestException('Invalid or expired otp');

    await this.redisService.delete(otpKey);

    return {
      otpToken: this.generateOtpToken(phoneNumber),
    };
  }

  async signupWithPin(dto: SignupWithPinDto) {
    // validate otp token
    if (!this.verifyOtpToken(dto.otpToken))
      throw new BadRequestException('Otp Token has expired');

    await this.prismaService.user.create({
      data: {
        phoneNumber: dto.phoneNumber,
        email: dto.email,
        name: dto.name,
        gender: dto.gender,
        pin: await hash(dto.pin.toString()),
      },
    });

    return {
      message: 'Signup successful',
    };
  }

  async loginWithPin(phoneNumber: string, pin: string) {
    const user = await this.prismaService.user.findUnique({
      where: {
        phoneNumber,
      },
    });

    if (!user) throw new NotFoundException('User not found');
    if (!(await compare(pin, user.pin)))
      throw new BadRequestException('Invalid pin');

    // omit sensitive information
    delete user.pin;
    delete user.password;

    return {
      user,
      token: this.generateAuthToken(user.id),
    };
  }

  private getOtpKey(phoneNumber: string, otp: string): string {
    return `${phoneNumber}:${otp}`;
  }

  private generateAuthToken(id: string): string {
    return this.jwtService.sign(
      { id },
      {
        secret: process.env.JWT_AUTH_TOKEN_SECRET,
        expiresIn: '30d',
      },
    );
  }

  private generateOtpToken(phoneNumber: string): string {
    return this.jwtService.sign(
      { phoneNumber },
      {
        secret: process.env.JWT_OTP_TOKEN_SECRET,
        expiresIn: '1d',
      },
    );
  }

  private async verifyOtpToken(token: string): Promise<boolean> {
    try {
      await this.jwtService.verify(token, {
        secret: process.env.JWT_OTP_TOKEN_SECRET,
      });
      return true;
    } catch {
      return false;
    }
  }
}
