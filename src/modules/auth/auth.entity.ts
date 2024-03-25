import { ApiProperty } from '@nestjs/swagger';
import { UserEntity } from '../users/users.entity';

export class CheckPhoneNumExistsEntity {
  @ApiProperty({
    example: true,
  })
  exists: boolean;
}

export class RequestOtpEntity {
  @ApiProperty({
    example: 'OTP sent successfully',
  })
  message: string;
}

export class VerifyOtpEntity {
  @ApiProperty({
    example:
      'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20vIiwidXRtX21lZGl1bSI6ImRpcmVjdCIsInV0bV9zb3VyY2UiOiJjbG91ZGluYXJ5IiwiTGFzdF9MYW5kaW5nX1BhZ2UiOiJodHRwczovL2Nsb3VkaW5hcnkuY29tL3VzZXJzL3JlZ2lzdGVyX2ZyZWUiLCJnaWQiOiIxMDk5MjMyNjU4LjE3MTA2NzI2NDYifQ==',
  })
  otpToken: string;
}

export class SignupEntity {
  @ApiProperty({
    example: 'Signup successful',
  })
  message: string;
}

export class LoginEntity {
  @ApiProperty({
    description: 'User details',
  })
  user: UserEntity;

  @ApiProperty({
    description: 'Authentication token',
    example:
      'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20vIiwidXRtX21lZGl1bSI6ImRpcmVjdCIsInV0bV9zb3VyY2UiOiJjbG91ZGluYXJ5IiwiTGFzdF9MYW5kaW5nX1BhZ2UiOiJodHRwczovL2Nsb3VkaW5hcnkuY29tL3VzZXJzL3JlZ2lzdGVyX2ZyZWUiLCJnaWQiOiIxMDk5MjMyNjU4LjE3MTA2NzI2NDYifQ==',
  })
  token: string;
}
