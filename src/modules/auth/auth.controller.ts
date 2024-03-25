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
import { isPhoneNumber } from 'class-validator';
import { Request } from 'express';
import {
  BadRequestErrorResponseEntity,
  InternalServerErrorResponseEntity,
} from 'src/modules/core/core.entity';
import { UserEntity } from '../users/users.entity';
import {
  LoginWithPasswordDto,
  LoginWithPinDto,
  SignupWithPasswordDto,
  SignupWithPinDto,
  VerifyOtpDto,
} from './auth.dto';
import {
  CheckPhoneNumExistsEntity,
  LoginEntity,
  RequestOtpEntity,
  SignupEntity,
  VerifyOtpEntity,
} from './auth.entity';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';

@Controller('auth')
@ApiTags('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('phones/:phoneNumber/exists')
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
    type: CheckPhoneNumExistsEntity,
    description:
      'True or false indicating whether a phone number exists or not',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  checkPhoneNumberExists(@Param('phoneNumber') phoneNumber: string) {
    return this.authService.checkPhoneNumberExists(phoneNumber);
  }

  @Post('phones/:phoneNumber/request-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Request otp',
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
    type: RequestOtpEntity,
    description: 'Otp Sent Successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid email or password',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  requestOtp(@Param('phoneNumber') phoneNumber: string) {
    // verify phone number
    if (!isPhoneNumber(phoneNumber, 'NG')) {
      throw new BadRequestException('Invalid phone number');
    }

    return this.authService.requestOtp(phoneNumber);
  }

  @Post('phones/verify-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verify otp',
  })
  @ApiOkResponse({
    status: HttpStatus.OK,
    type: VerifyOtpEntity,
    description: 'Otp token',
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
  @ApiOperation({
    summary: 'Sign up with pin',
  })
  @ApiBody({ type: SignupWithPinDto })
  @ApiCreatedResponse({
    type: SignupEntity,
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
  @ApiOperation({
    summary: 'Sign up with password',
  })
  @ApiBody({ type: SignupWithPinDto })
  @ApiOkResponse({
    type: SignupEntity,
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
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Login with pin',
  })
  @ApiBody({ type: LoginWithPinDto })
  @ApiOkResponse({
    type: LoginEntity,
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
  @ApiOperation({
    summary: 'Login with password',
  })
  @ApiBody({ type: LoginWithPasswordDto })
  @ApiOkResponse({
    type: LoginEntity,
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
