import { Injectable } from '@nestjs/common';
import {
  LoginWithOtpDto,
  RequestOtpDto,
  SignupDto,
  UpdateProfileDto,
} from './auth.dto';

@Injectable()
export class AuthService {
  async requestOtp(dto: RequestOtpDto) {}

  async loginWithOtp(dto: LoginWithOtpDto) {}

  async signup(dto: SignupDto) {}

  async updateProfile(dto: UpdateProfileDto) {}
}
