import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Patch,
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
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { isEmail, isPhoneNumber } from 'class-validator';
import { Request } from 'express';
import {
  BadRequestErrorResponseEntity,
  InternalServerErrorResponseEntity,
  NotFoundResponseEntity,
} from 'src/modules/core/core.entity';
import { convertToInternationalFormat } from 'src/utils/misc';
import { UserEntity } from '../users/users.entity';
import {
  ForgotCredentialsDto,
  LoginWithPasswordDto,
  LoginWithPinDto,
  ResetPasswordDto,
  ResetPinDto,
  SignupWithPasswordDto,
  SignupWithPinDto,
  VerifyOtpDto,
  VerifyResetCredentialsRequestDto,
} from './auth.dto';
import { AuthTokensEntity } from './auth.entity';
import { AuthService } from './auth.service';
import { NotAccessRestricted } from './decorators/auth.decorator';
import { AuthGuard } from './guards/auth.guard';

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
        required: false,
        description: 'Phone number',
        example: '2349056748873',
      },
      {
        name: 'email',
        in: 'query',
        required: false,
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
      phoneNumber = convertToInternationalFormat(phoneNumber);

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

  @Post('/request-otp')
  @NotAccessRestricted()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Request otp',
    parameters: [
      {
        name: 'phoneNumber',
        in: 'query',
        required: false,
        description: 'Phone number',
        example: '2349056748873',
      },
      {
        name: 'email',
        in: 'query',
        required: false,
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
      phoneNumber = convertToInternationalFormat(phoneNumber);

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

  @Post('/verify-otp')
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
    description: 'Verification successful',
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
    return this.authService.verifyOtp(dto.otp, dto.phoneNumber, dto.email);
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
    return this.authService.signup(dto);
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
    return this.authService.signup(dto);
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
        accessToken:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
        refreshToken:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
      },
    },
    description: 'User Details and Authentication tokens',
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
    return this.authService.login(dto);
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
        accessToken:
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
    return this.authService.login(dto);
  }

  @Post('forgot/pin')
  @NotAccessRestricted()
  @ApiOperation({
    summary: 'Request an otp to change pin',
  })
  @ApiBody({ type: ForgotCredentialsDto })
  @ApiOkResponse({
    schema: {
      example: {
        message: 'Otp sent successfully to junaidaaliyah260@gmail.com.',
      },
    },
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'No account exists for this phone number',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async forgotPin(@Body() dto: ForgotCredentialsDto) {
    return this.authService.forgotCredentials(dto.phoneNumber, dto.email, true);
  }

  @Post('forgot/pin/verify')
  @NotAccessRestricted()
  @ApiOperation({
    summary: 'Verify otp that was sent to user to reset their pin',
  })
  @ApiBody({ type: VerifyResetCredentialsRequestDto })
  @ApiOkResponse({
    schema: {
      example: {
        message: 'Otp verified successfully.',
      },
    },
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'No account exists for this phone number',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async verifyResetPinRequest(@Body() dto: VerifyResetCredentialsRequestDto) {
    return this.authService.verifyResetPinRequest(dto);
  }

  @Patch('reset/pin')
  @NotAccessRestricted()
  @ApiOperation({
    summary: "Reset a user's login pin",
  })
  @ApiBody({ type: ResetPinDto })
  @ApiOkResponse({
    schema: {
      example: {
        message: 'Pin changed successfully',
      },
    },
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'No account exists for this phone number',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async resetPin(@Body() dto: ResetPinDto) {
    return this.authService.resetPinOrPassword(dto);
  }

  @Post('forgot/password')
  @NotAccessRestricted()
  @ApiOperation({
    summary: 'Request an otp to change password',
  })
  @ApiBody({ type: ForgotCredentialsDto })
  @ApiOkResponse({
    schema: {
      example: {
        message: 'Otp sent successfully to junaidaaliyah260@gmail.com.',
      },
    },
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'No account exists for this phone number',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async forgotPassword(@Body() dto: ForgotCredentialsDto) {
    return this.authService.forgotCredentials(
      dto.phoneNumber,
      dto.email,
      false,
    );
  }

  @Post('forgot/password/verify')
  @NotAccessRestricted()
  @ApiOperation({
    summary: 'Verify otp that was sent to user to reset their password',
  })
  @ApiBody({ type: VerifyResetCredentialsRequestDto })
  @ApiOkResponse({
    schema: {
      example: {
        message: 'Otp verified successfully.',
      },
    },
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'No account exists for this phone number',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async verifyResetPasswordRequest(
    @Body() dto: VerifyResetCredentialsRequestDto,
  ) {
    return this.authService.verifyResetPasswordRequest(dto);
  }

  @Patch('reset/password')
  @NotAccessRestricted()
  @ApiOperation({
    summary: "Reset a user's login password",
  })
  @ApiBody({ type: ResetPinDto })
  @ApiOkResponse({
    schema: {
      example: {
        message: 'Password changed successfully',
      },
    },
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'No account exists for this phone number',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPinOrPassword(dto);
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

  @Post('/refresh')
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiOkResponse({
    type: AuthTokensEntity,
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
  })
  @ApiInternalServerErrorResponse({
    description: 'Something went wrong',
    type: InternalServerErrorResponseEntity,
  })
  @HttpCode(HttpStatus.OK)
  refreshToken(@Headers('x-refresh-token') refreshToken: string) {
    return this.authService.refreshToken(refreshToken);
  }
}
