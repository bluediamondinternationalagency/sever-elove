import {
  BadRequestException,
  Body,
  Controller,
  HttpStatus,
  NotImplementedException,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { validate } from 'class-validator';
import {
  BadRequestErrorResponseEntity,
  InternalServerErrorResponseEntity,
} from 'src/modules/core/core.entity';
import {
  LoginDto,
  LoginWithPinDto,
  RequestOtpDto,
  SignupDto,
  SignupWithPinDto,
  VerifyOtpDto,
} from './auth.dto';
import {
  LoginEntity,
  RequestOtpEntity,
  SignupEntity,
  VerifyOtpEntity,
} from './auth.entity';
import { AuthService } from './auth.service';

@Controller('auth')
@ApiTags('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('request-otp')
  @ApiOperation({
    summary: 'Request otp',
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
  requestOtp(@Body() dto: RequestOtpDto) {
    return this.authService.requestOtp(dto.phoneNumber);
  }

  @Post('verify-otp')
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

  @Post('signup')
  @ApiOperation({
    summary: 'Sign up with pin or password',
  })
  @ApiBody({ type: SignupDto || SignupWithPinDto })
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
  async signup(@Body() dto: any) {
    if (dto.pin) {
      dto = new SignupWithPinDto(
        dto.phoneNumber,
        dto.email,
        dto.name,
        dto.gender,
        dto.pin,
      );
      await validate(dto).then((errors) => {
        if (errors.length > 0) {
          throw new BadRequestException(errors);
        }
      });
      return this.authService.signupWithPin(dto);
    }

    throw new NotImplementedException();
  }

  @Post('login')
  @ApiOperation({
    summary: 'Login with pin or password',
  })
  @ApiBody({ type: LoginDto && LoginWithPinDto })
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
  async login(@Body() dto: any) {
    if (dto.pin) {
      dto = new LoginWithPinDto(dto.phoneNumber, dto.pin);
      await validate(dto).then((errors) => {
        if (errors.length > 0) {
          throw new BadRequestException(errors);
        }
      });
      return this.authService.loginWithPin(dto.phoneNumber, dto.pin);
    }

    throw new NotImplementedException();
  }
}
