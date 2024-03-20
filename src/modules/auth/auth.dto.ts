import { ApiProperty } from '@nestjs/swagger';
import { Gender } from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsJWT,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsPhoneNumber,
  IsString,
  Length,
} from 'class-validator';

export class RequestOtpDto {
  @ApiProperty({
    type: String,
    description: "The user's phone number",
    example: '+2349056748873',
  })
  @IsNotEmpty()
  @IsString()
  @IsPhoneNumber('NG')
  phoneNumber: string;
}

export class VerifyOtpDto {
  @ApiProperty({
    type: String,
    description: "The user's phone number",
    example: '+2349056748873',
  })
  @IsNotEmpty()
  @IsString()
  @IsPhoneNumber('NG')
  phoneNumber: string;

  @ApiProperty({
    type: String,
    description: 'The otp that was sent to the user',
    example: '893876',
  })
  @IsNotEmpty()
  @IsNumberString()
  @Length(6, 6)
  otp: string;
}

export class LoginDto {
  @ApiProperty({
    type: String,
    description: "The user's phone number",
    example: '+2349056748873',
  })
  @IsNotEmpty()
  @IsString()
  @IsPhoneNumber('NG')
  phoneNumber: string;
}

export class LoginWithPinDto extends LoginDto {
  constructor(phoneNumber: string, pin: number) {
    super();
    this.phoneNumber = phoneNumber;
    this.pin = pin;
  }

  @ApiProperty({
    type: Number,
    description: "The user's login pin",
    example: '3465',
  })
  @IsNotEmpty()
  @IsNumberString()
  @Length(4, 4)
  pin: number;
}

export class SignupDto {
  @ApiProperty({
    type: String,
    description: "The user's phone number",
    example: '+2349056748873',
  })
  @IsNotEmpty()
  @IsString()
  @IsPhoneNumber('NG')
  phoneNumber: string;

  @ApiProperty({
    type: String,
    description: "The user's email",
    example: 'johndoe@gmail.com',
  })
  @IsNotEmpty()
  @IsString()
  @IsEmail()
  email: string;

  @ApiProperty({
    type: String,
    description: "The user's full name",
    example: 'John Doe',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    type: String,
    description: "The user's gender",
    example: 'MALE',
  })
  @IsNotEmpty()
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({
    type: String,
    description: 'The JWT token obtained from verifying OTP',
    example:
      'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20vIiwidXRtX21lZGl1bSI6ImRpcmVjdCIsInV0bV9zb3VyY2UiOiJjbG91ZGluYXJ5IiwiTGFzdF9MYW5kaW5nX1BhZ2UiOiJodHRwczovL2Nsb3VkaW5hcnkuY29tL3VzZXJzL3JlZ2lzdGVyX2ZyZWUiLCJnaWQiOiIxMDk5MjMyNjU4LjE3MTA2NzI2NDYifQ==',
  })
  @IsNotEmpty()
  @IsString()
  @IsJWT({ message: 'Invalid or expired otp token' })
  otpToken: string;
}

export class SignupWithPinDto extends SignupDto {
  constructor(
    phoneNumber: string,
    email: string,
    name: string,
    gender: Gender,
    pin: number,
  ) {
    super();
    this.phoneNumber = phoneNumber;
    this.email = email;
    this.name = name;
    this.gender = gender;
    this.pin = pin;
  }

  @ApiProperty({
    type: Number,
    description: "The user's login pin",
    example: '3465',
  })
  @IsNotEmpty()
  @IsNumberString()
  @Length(4, 4)
  @IsNotEmpty()
  @IsNumber()
  @Length(4, 4)
  pin: number;
}
