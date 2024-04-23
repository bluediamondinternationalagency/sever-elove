import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotImplementedException,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { isEmail, isPhoneNumber } from 'class-validator';
import { Request } from 'express';
import {
  BadRequestErrorResponseEntity,
  InternalServerErrorResponseEntity,
} from 'src/modules/core/core.entity';
import { UserEntity } from '../users/users.entity';
import { NotAccessRestricted } from './auth.decorator';
import {
  LoginWithPasswordDto,
  LoginWithPinDto,
  SignupWithPasswordDto,
  SignupWithPinDto,
  VerifyOtpDto,
} from './auth.dto';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';

@Controller('auth')
@ApiTags('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('/exists')
  @NotAccessRestricted()
  @ApiOperation({
    summary: 'Check if a phone number or email exists in database',
    parameters: [
      {
        name: 'phoneNumber',
        in: 'query',
        description: 'Phone number',
        example: '+2349056748873',
      },
      {
        name: 'email',
        in: 'query',
        description: 'Email',
        example: 'junaidaaliyah260@gmail.com',
      },
    ],
  })
  @ApiOkResponse({
    schema: {
      example: {
        exists: true,
      },
    },
    description:
      'True or false indicating whether the phone number/email exists or not',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  checkExists(
    @Query('phoneNumber') phoneNumber?: string,
    @Query('email') email?: string,
  ) {
    if (!phoneNumber && !email)
      throw new BadRequestException('Either phone number or email is required');

    if (phoneNumber) {
      // verify phone number
      if (!isPhoneNumber(phoneNumber, 'NG')) {
        throw new BadRequestException('Invalid phone number');
      }

      return this.authService.checkPhoneNumberExists(phoneNumber);
    } else {
      // verify email
      if (!isEmail(email)) {
        throw new BadRequestException('Invalid email');
      }

      return this.authService.checkEmailExists(email);
    }
  }

  @Get('phones/:phoneNumber/exists')
  @NotAccessRestricted()
  @ApiOperation({
    summary: 'Check if a phone number exists in database',
    parameters: [
      {
        name: 'phoneNumber',
        in: 'path',
        description: 'Phone number',
        example: '+2349056748873',
      },
    ],
  })
  @ApiOkResponse({
    schema: {
      example: {
        exists: true,
      },
    },
    description:
      'True or false indicating whether a phone number exists or not',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  checkPhoneNumberExists(@Param('phoneNumber') phoneNumber: string) {
    // verify phone number
    if (!isPhoneNumber(phoneNumber, 'NG')) {
      throw new BadRequestException('Invalid phone number');
    }

    return this.authService.checkPhoneNumberExists(phoneNumber);
  }

  @Post('/request-otp')
  @NotAccessRestricted()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Request otp',
    parameters: [
      {
        name: 'phoneNumber',
        in: 'query',
        description: 'Phone number',
        example: '+2349056748873',
      },
      {
        name: 'email',
        in: 'query',
        description: 'Email',
        example: 'junaidaaliyah260@gmail.com',
      },
    ],
  })
  @ApiOkResponse({
    schema: {
      example: {
        message: 'OTP sent to +2349056748873 successfully',
      },
    },
    description: 'Otp sent to phone number or email successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid email or password',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  requestOtp(
    @Query('phoneNumber') phoneNumber: string,
    @Query('email') email: string,
  ) {
    if (!phoneNumber && !email)
      throw new BadRequestException('Please provide phone number or email');

    if (phoneNumber) {
      // verify phone number
      if (!isPhoneNumber(phoneNumber, 'NG')) {
        throw new BadRequestException('Invalid phone number');
      }
    } else {
      // verify email
      if (!isEmail(email)) {
        throw new BadRequestException('Invalid email');
      }
    }

    return this.authService.requestOtp(phoneNumber, email);
  }

  @Post('phones/verify-otp')
  @NotAccessRestricted()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verify otp',
  })
  @ApiOkResponse({
    schema: {
      example: {
        message: 'Phone number verified successfully',
      },
    },
    description: 'Phone number verified successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid or expired otp',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto.phoneNumber, dto.otp);
  }

  @Post('signup/pin')
  @NotAccessRestricted()
  @ApiOperation({
    summary: 'Sign up with pin',
  })
  @ApiCreatedResponse({
    schema: {
      example: {
        message: 'Signup successful',
      },
    },
    description: 'Signup successful',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid or expired otp token',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async signupWithPin(@Body() dto: SignupWithPinDto) {
    return this.authService.signupWithPin(dto);
  }

  @Post('signup/password')
  @NotAccessRestricted()
  @ApiOperation({
    summary: 'Sign up with password',
  })
  @ApiOkResponse({
    schema: {
      example: {
        message: 'Signup successful',
      },
    },
    description: 'Signup successful',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid or expired otp token',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async signupWithPassword(@Body() dto: SignupWithPasswordDto) {
    console.log(dto);

    throw new NotImplementedException();
  }

  @Post('login/pin')
  @NotAccessRestricted()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Login with pin',
  })
  @ApiBody({ type: LoginWithPinDto })
  @ApiOkResponse({
    schema: {
      example: {
        user: UserEntity,
        token:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
      },
    },
    description: 'User Details and Authentication token',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid phone number or pin',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async loginWithPin(@Body() dto: LoginWithPinDto) {
    return this.authService.loginWithPin(dto.phoneNumber, dto.pin);
  }

  @Post('login/password')
  @NotAccessRestricted()
  @ApiOperation({
    summary: 'Login with password',
  })
  @ApiBody({ type: LoginWithPasswordDto })
  @ApiOkResponse({
    schema: {
      example: {
        user: UserEntity,
        token:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
      },
    },
    description: 'User Details and Authentication token',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid email or password',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async loginWithPassword(@Body() dto: LoginWithPasswordDto) {
    console.log(dto);

    throw new NotImplementedException();
  }

  @Get('profile')
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Get user profile',
  })
  @ApiOkResponse({
    type: UserEntity,
    description: 'User Details',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async getProfile(@Req() req: Request) {
    return this.authService.getProfile(req.user.id);
  }
}
