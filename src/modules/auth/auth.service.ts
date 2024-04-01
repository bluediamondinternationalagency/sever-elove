import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'src/lib/bcrypt';
import { generateRandomNumString } from 'src/utils/misc';
import { EmailService } from '../email/email.service';
import { GestureType } from '../gestures/gestures.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { SmsService } from '../sms/sms.service';
import { SignupWithPinDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly smsService: SmsService,
    private readonly emailService: EmailService,
    private readonly redisService: RedisService,
    private readonly prismaService: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async checkPhoneNumberExists(phoneNumber: string) {
    const count = await this.prismaService.user.count({
      where: {
        phoneNumber,
      },
    });

    return {
      exists: count !== 0,
    };
  }

  async requestOtp(phoneNumber: string) {
    const otp = generateRandomNumString(6);
    await this.redisService.save(
      this.getOtpKey(phoneNumber, otp),
      undefined,
      600,
    );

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
      otpToken: await this.generateOtpToken(phoneNumber),
    };
  }

  async signupWithPin(dto: SignupWithPinDto) {
    const otpPayload = await this.verifyOtpToken(dto.otpToken);
    // validate otp token
    if (!otpPayload) throw new BadRequestException('Otp Token has expired');

    if (otpPayload.phoneNumber !== dto.phoneNumber)
      throw new BadRequestException(
        'Phone number does not match with otp token',
      );

    dto.pin = await hash(dto.pin);

    if (
      await this.prismaService.user.count({
        where: { phoneNumber: dto.phoneNumber },
      })
    )
      throw new BadRequestException('Phone number already exists');

    if (await this.prismaService.user.count({ where: { email: dto.email } }))
      throw new BadRequestException('Email already exists');

    const user = await this.prismaService.user.create({
      data: {
        phoneNumber: dto.phoneNumber,
        email: dto.email,
        name: dto.name,
        gender: dto.gender,
        pin: dto.pin,
      },
      select: { id: true },
    });

    await this.prismaService.$transaction([
      this.prismaService.userBasicDetail.create({
        data: {
          userId: user.id,
        },
      }),
      this.prismaService.userGesture.create({
        data: {
          userId: user.id,
          breakdown: {
            [GestureType.WAVE]: 15,
            [GestureType.HEART]: 5,
            [GestureType.ROSE]: 0,
          },
          total: 20,
          lastReplenishDate: new Date(),
        },
      }),
      this.prismaService.userMaterialPoint.create({
        data: {
          userId: user.id,
        },
      }),
    ]);

    this.emailService
      .sendEmail({
        subject: 'Welcome to R4M - Find Your Forever Love!',
        templateId: this.configService.getOrThrow('WELCOME_TEMPLATE_ID'),
        variables: {
          name: dto.name,
        },
        recipient: dto.email,
      })
      .catch((err) => console.error('Error sending welcome email', err));

    return {
      message: 'Signup successful',
    };
  }

  async loginWithPin(phoneNumber: string, pin: string) {
    const user = await this.prismaService.user.findUnique({
      where: {
        phoneNumber,
      },
      include: {
        basicDetails: true,
        advancedDetails: true,
        materialPoints: true,
        gestureOverview: true,
      },
    });

    if (!user) throw new BadRequestException('Invalid phone number');
    if (!(await compare(pin, user.pin)))
      throw new BadRequestException('Invalid phone number or pin');

    if (user.deleted) {
      await this.prismaService.user.update({
        where: {
          id: user.id,
        },
        data: {
          deleted: false,
        },
      });

      this.emailService
        .sendEmail({
          subject: `Welcome Back to R4M, ${user.name}!`,
          templateId: this.configService.getOrThrow(
            'ACCOUNT_REACTIVATION_TEMPLATE_ID',
          ),
          variables: {
            name: user.name,
          },
          recipient: user.email,
        })
        .catch((err) =>
          console.error('Error sending account reactivation email', err),
        );
    }

    // omit sensitive information
    delete user.pin;
    delete user.password;

    return {
      user,
      token: await this.jwtService.signAsync({ id: user.id }),
    };
  }

  async getProfile(userId: string) {
    return this.prismaService.user.findUnique({
      where: {
        id: userId,
      },
      include: {
        basicDetails: true,
        advancedDetails: true,
        materialPoints: true,
        gestureOverview: true,
      },
    });
  }

  private getOtpKey(phoneNumber: string, otp: string): string {
    return `${phoneNumber}:${otp}`;
  }

  private async generateOtpToken(phoneNumber: string): Promise<string> {
    return this.jwtService.signAsync(
      { phoneNumber },
      {
        secret: this.configService.getOrThrow('JWT_OTP_TOKEN_SECRET'),
        expiresIn: '1d',
      },
    );
  }

  private async verifyOtpToken(
    token: string,
  ): Promise<{ phoneNumber: string } | null> {
    try {
      return await this.jwtService.verifyAsync(token, {
        secret: this.configService.getOrThrow('JWT_OTP_TOKEN_SECRET'),
      });
    } catch {
      return null;
    }
  }
}
