import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import { compare, hash } from 'src/lib/bcrypt';
import {
  convertToInternationalFormat,
  generateRandomNumString,
} from 'src/utils/misc';
import { EmailService } from '../email/email.service';
import { GestureType } from '../gestures/gestures.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { SmsService } from '../sms/sms.service';
import {
  LoginWithPasswordDto,
  LoginWithPinDto,
  ResetPasswordDto,
  ResetPinDto,
  SignupWithPasswordDto,
  SignupWithPinDto,
  VerifyResetCredentialsRequestDto,
} from './auth.dto';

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

  private readonly otpKeyPrefix = 'OTP';
  private readonly verifiedPrefix = 'VERIFIED';
  private readonly forgotPinPrefix = 'FORGOT_PIN';
  private readonly forgotPasswordPrefix = 'FORGOT_PASSWORD';
  private readonly resetPinRequestPrefix = 'RESET_PIN_REQUEST';
  private readonly resetPasswordRequestPrefix = 'RESET_PASSWORD_REQUEST';

  async checkPhoneNumberExists(phoneNumber: string) {
    phoneNumber = convertToInternationalFormat(phoneNumber);

    const count = await this.prismaService.user.count({
      where: {
        phoneNumber,
      },
    });

    return {
      exists: count !== 0,
    };
  }

  async checkEmailExists(email: string) {
    const count = await this.prismaService.user.count({
      where: {
        email,
      },
    });

    return {
      exists: count !== 0,
    };
  }

  async requestOtp(phoneNumber?: string, email?: string) {
    if (phoneNumber) phoneNumber = convertToInternationalFormat(phoneNumber);

    const otp = generateRandomNumString(6);
    await this.redisService.save(
      `${this.otpKeyPrefix}:${phoneNumber || email}`,
      otp,
      600,
    );

    if (phoneNumber) {
      await this.sendOtp(phoneNumber, otp);
    } else {
      await this.emailService.sendEmail({
        recipient: email,
        subject: 'Your verification code',
        htmlPart: `Your R4M verification code is ${otp}. Do not share this with anyone.`,
      });
    }

    return {
      message: `Otp sent to ${phoneNumber ? phoneNumber : email} successfully`,
    };
  }

  async verifyOtp(otp: string, phoneNumber?: string, email?: string) {
    if (phoneNumber) phoneNumber = convertToInternationalFormat(phoneNumber);

    let user: User;

    if (phoneNumber) {
      user = await this.prismaService.user.findUnique({
        where: {
          phoneNumber,
        },
      });
      if (user && user.phoneNumberVerified)
        throw new BadRequestException('Phone number already verified');
    } else {
      user = await this.prismaService.user.findUnique({
        where: {
          email,
        },
      });
      if (user && user.emailVerified)
        throw new BadRequestException('Email already verified');
    }

    const otpKey = `${this.otpKeyPrefix}:${phoneNumber || email}`;

    const otpInStorage = await this.redisService.get(otpKey);
    if (!otpInStorage) throw new BadRequestException('Invalid or expired otp');

    if (otp !== otpInStorage)
      throw new BadRequestException('Invalid or expired otp');

    if (user) {
      if (phoneNumber)
        await this.prismaService.user.update({
          where: {
            id: user.id,
          },
          data: {
            phoneNumberVerified: true,
          },
        });
      else
        await this.prismaService.user.update({
          where: {
            id: user.id,
          },
          data: {
            emailVerified: true,
          },
        });
    } else
      await this.redisService.save(
        `${this.verifiedPrefix}:${phoneNumber || email}`,
        undefined,
      );

    await this.redisService.delete(otpKey);

    return {
      message: `${phoneNumber ? 'Phone number' : 'Email'} verified successfully`,
    };
  }

  async signup(dto: SignupWithPinDto | SignupWithPasswordDto) {
    dto.phoneNumber = convertToInternationalFormat(dto.phoneNumber);

    if (
      await this.prismaService.user.count({
        where: { phoneNumber: dto.phoneNumber },
      })
    )
      throw new BadRequestException('Phone number already exists');

    if (await this.prismaService.user.count({ where: { email: dto.email } }))
      throw new BadRequestException('Email already exists');

    const phoneNumberVerified = await this.redisService.checkExists(
      `${this.verifiedPrefix}:${dto.phoneNumber}`,
    );
    const emailVerified = await this.redisService.checkExists(
      `${this.verifiedPrefix}:${dto.email}`,
    );

    if (!phoneNumberVerified && !emailVerified)
      throw new BadRequestException('Phone number or email must be verified');

    await Promise.all([
      this.redisService.delete(`${this.verifiedPrefix}:${dto.phoneNumber}`),
      this.redisService.delete(`${this.verifiedPrefix}:${dto.email}`),
    ]);

    if (dto instanceof SignupWithPinDto) dto.pin = await hash(dto.pin);
    if (dto instanceof SignupWithPasswordDto)
      dto.password = await hash(dto.password);

    dto.name = dto.name
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .map((word) => word.trim())
      .join(' ');

    const user = await this.prismaService.user.create({
      data: {
        phoneNumber: dto.phoneNumber,
        email: dto.email,
        name: dto.name,
        gender: dto.gender,
        [dto instanceof SignupWithPinDto ? 'pin' : 'password']:
          dto instanceof SignupWithPinDto ? dto.pin : dto.password,
        phoneNumberVerified,
        emailVerified,
      },
      select: { id: true },
    });

    await this.prismaService.$transaction([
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
      this.prismaService.userBasicDetail.create({
        data: {
          userId: user.id,
        },
      }),
      this.prismaService.userAdvancedDetail.create({
        data: {
          userId: user.id,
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

  async login(dto: LoginWithPinDto | LoginWithPasswordDto) {
    let user: User;

    if (dto instanceof LoginWithPinDto) {
      dto.phoneNumber = convertToInternationalFormat(dto.phoneNumber);

      user = await this.prismaService.user.findUnique({
        where: {
          phoneNumber: dto.phoneNumber,
        },
        include: {
          basicDetails: true,
          advancedDetails: true,
          materialPoints: true,
          gestureOverview: true,
        },
      });

      if (!user) throw new BadRequestException('Invalid phone number');

      if (!user.pin || !(await compare(dto.pin, user.pin)))
        throw new BadRequestException('Invalid phone number or pin');
    } else {
      user = await this.prismaService.user.findUnique({
        where: {
          email: dto.email,
        },
        include: {
          basicDetails: true,
          advancedDetails: true,
          materialPoints: true,
          gestureOverview: true,
        },
      });

      if (!user) throw new BadRequestException('Invalid email address');

      if (!user.password || !(await compare(dto.password, user.password)))
        throw new BadRequestException('Invalid email or password');
    }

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

  async forgotCredentials(
    phoneNumber: string,
    email: string,
    forgotPin: boolean,
  ) {
    phoneNumber = convertToInternationalFormat(phoneNumber);

    if (!phoneNumber && !email)
      throw new BadRequestException('Phone number or email is required');

    if (phoneNumber) {
      const user = await this.prismaService.user.findUnique({
        where: {
          phoneNumber,
        },
      });
      if (!user)
        throw new NotFoundException('No account exists for this phone number');

      const otp = generateRandomNumString(6);

      if (forgotPin) {
        await this.redisService.save(
          `${this.forgotPinPrefix}:${phoneNumber}`,
          otp,
          600,
        );

        await this.sendResetPinOtp(phoneNumber, otp);
      } else {
        await this.redisService.save(
          `${this.forgotPasswordPrefix}:${phoneNumber}`,
          otp,
          600,
        );

        await this.sendResetPasswordOtp(phoneNumber, otp);
      }
    } else {
      const user = await this.prismaService.user.findUnique({
        where: {
          email,
        },
      });
      if (!user)
        throw new NotFoundException('No account exists for this email');

      const otp = generateRandomNumString(6);

      if (forgotPin) {
        await this.redisService.save(
          `${this.forgotPinPrefix}:${email}`,
          otp,
          600,
        );

        await this.emailService.sendEmail({
          recipient: user.email,
          subject: 'Reset pin request',
          templateId: this.configService.getOrThrow(
            'RESET_PIN_EMAIL_TEMPLATE_ID',
          ),
          variables: {
            otp,
          },
        });
      } else {
        await this.redisService.save(
          `${this.forgotPasswordPrefix}:${email}`,
          otp,
          600,
        );

        await this.emailService.sendEmail({
          recipient: user.email,
          subject: 'Reset password request',
          templateId: this.configService.getOrThrow(
            'RESET_PASSWORD_EMAIL_TEMPLATE_ID',
          ),
          variables: {
            otp,
          },
        });
      }
    }

    return {
      message: `OTP sent successfully to ${phoneNumber ? phoneNumber : email}`,
    };
  }

  async verifyResetPinRequest({
    phoneNumber,
    email,
    otp,
  }: VerifyResetCredentialsRequestDto) {
    if (phoneNumber) phoneNumber = convertToInternationalFormat(phoneNumber);

    if (!phoneNumber && !email)
      throw new BadRequestException('Phone number or email is required');

    if (phoneNumber) {
      const redisOtp = await this.redisService.get(
        `${this.forgotPinPrefix}:${phoneNumber}`,
      );
      if (!redisOtp || redisOtp !== otp)
        throw new BadRequestException('Invalid or expired otp');

      await Promise.all([
        this.redisService.save(
          `${this.resetPinRequestPrefix}:${phoneNumber}`,
          null,
          600,
        ),
        this.redisService.delete(`${this.forgotPinPrefix}:${phoneNumber}`),
      ]);
    } else {
      const redisOtp = await this.redisService.get(
        `${this.forgotPinPrefix}:${email}`,
      );
      if (!redisOtp || redisOtp !== otp)
        throw new BadRequestException('Invalid or expired otp');

      await Promise.all([
        this.redisService.save(
          `${this.resetPinRequestPrefix}:${email}`,
          null,
          600,
        ),
        this.redisService.delete(`${this.forgotPinPrefix}:${email}`),
      ]);
    }

    return {
      message: 'Otp verified successfully',
    };
  }

  async verifyResetPasswordRequest({
    phoneNumber,
    email,
    otp,
  }: VerifyResetCredentialsRequestDto) {
    if (phoneNumber) phoneNumber = convertToInternationalFormat(phoneNumber);

    if (!phoneNumber && !email)
      throw new BadRequestException('Phone number or email is required');

    if (phoneNumber) {
      const redisOtp = await this.redisService.get(
        `${this.forgotPasswordPrefix}:${phoneNumber}`,
      );
      if (!redisOtp || redisOtp !== otp)
        throw new BadRequestException('Invalid or expired otp');

      await Promise.all([
        this.redisService.save(
          `${this.resetPasswordRequestPrefix}:${phoneNumber}`,
          null,
          600,
        ),
        this.redisService.delete(`${this.forgotPasswordPrefix}:${phoneNumber}`),
      ]);
    } else {
      const redisOtp = await this.redisService.get(
        `${this.forgotPasswordPrefix}:${email}`,
      );
      if (!redisOtp || redisOtp !== otp)
        throw new BadRequestException('Invalid or expired otp');

      await Promise.all([
        this.redisService.save(
          `${this.resetPasswordRequestPrefix}:${email}`,
          null,
          600,
        ),
        this.redisService.delete(`${this.forgotPasswordPrefix}:${email}`),
      ]);
    }

    return {
      message: 'Otp verified successfully',
    };
  }

  async resetPinOrPassword(dto: ResetPinDto | ResetPasswordDto) {
    if (dto.phoneNumber)
      dto.phoneNumber = convertToInternationalFormat(dto.phoneNumber);

    if (!dto.phoneNumber && !dto.email)
      throw new BadRequestException('Phone number or email is required');

    let user: User;

    if (dto.phoneNumber) {
      user = await this.prismaService.user.findUnique({
        where: {
          phoneNumber: dto.phoneNumber,
        },
      });
      if (!user)
        throw new NotFoundException('No account exists for this phone number');
    } else {
      user = await this.prismaService.user.findUnique({
        where: {
          email: dto.email,
        },
      });
      if (!user)
        throw new NotFoundException('No account exists for this email');

      const resetPinRequestExists = await this.redisService.checkExists(
        `${this.resetPinRequestPrefix}:${dto.email}`,
      );
      if (!resetPinRequestExists)
        throw new BadRequestException(
          'No request to reset pin exists for this email.',
        );
    }

    if (dto instanceof ResetPinDto) {
      const resetPinRequestExists = await this.redisService.checkExists(
        `${this.resetPinRequestPrefix}:${dto.phoneNumber || dto.email}`,
      );
      if (!resetPinRequestExists)
        throw new BadRequestException(
          `No request to reset pin exists for this ${dto.phoneNumber ? 'phone number' : 'email'}.`,
        );

      dto.pin = await hash(dto.pin);

      await this.prismaService.user.update({
        where: {
          id: user.id,
        },
        data: {
          pin: dto.pin,
        },
      });
      await this.redisService.delete(
        `${this.resetPinRequestPrefix}:${dto.phoneNumber || dto.email}`,
      );
    } else {
      const resetPasswordRequestExists = await this.redisService.checkExists(
        `${this.resetPasswordRequestPrefix}:${dto.phoneNumber || dto.email}`,
      );
      if (!resetPasswordRequestExists)
        throw new BadRequestException(
          `No request to reset password exists for this ${dto.phoneNumber ? 'phone number' : 'email'}.`,
        );

      dto.password = await hash(dto.password);

      await this.prismaService.user.update({
        where: {
          id: user.id,
        },
        data: {
          password: dto.password,
        },
      });
      await this.redisService.delete(
        `${this.resetPasswordRequestPrefix}:${dto.phoneNumber || dto.email}`,
      );
    }

    return {
      message: `${dto instanceof ResetPinDto ? 'Pin changed successfully' : 'Password changed successfully'}`,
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

  private async sendOtp(phoneNumber: string, otp: string) {
    return this.smsService.sendSms({
      phoneNumber,
      templateId: this.configService.getOrThrow(
        'VERIFY_PHONE_NUMBER_TEMPLATE_ID',
      ),
      data: {
        otp,
      },
    });
  }

  private async sendResetPinOtp(phoneNumber: string, otp: string) {
    return this.smsService.sendSms({
      phoneNumber,
      templateId: this.configService.getOrThrow('RESET_PIN_SMS_TEMPLATE_ID'),
      data: {
        otp,
      },
    });
  }

  private async sendResetPasswordOtp(phoneNumber: string, otp: string) {
    return this.smsService.sendSms({
      phoneNumber,
      templateId: this.configService.getOrThrow(
        'RESET_PASSWORD_SMS_TEMPLATE_ID',
      ),
      data: {
        otp,
      },
    });
  }
}
