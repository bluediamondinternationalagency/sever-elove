import { ApiProperty } from '@nestjs/swagger';
import { Gender } from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsJWT,
  IsNotEmpty,
  IsNumberString,
  IsPhoneNumber,
  IsString,
  IsStrongPassword,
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

export class LoginWithPinDto {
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
    description: "The user's login pin",
    example: '3465',
  })
  @IsNotEmpty()
  @IsNumberString()
  @Length(3, 5)
  pin: string;
}

export class LoginWithPasswordDto {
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
    type: Number,
    description: "The user's login password",
    example: 'John@123',
  })
  @IsNotEmpty()
  @IsString()
  @IsStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minNumbers: 1,
    minSymbols: 1,
    minUppercase: 1,
  })
  password: string;
}

class SignupDto {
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
    enum: Gender,
    description: "The user's gender",
    example: Object.values(Gender)[0],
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
  @IsJWT({ message: 'Invalid otp token' })
  otpToken: string;
}

export class SignupWithPinDto extends SignupDto {
  @ApiProperty({
    type: String,
    description: "The user's login pin",
    example: '3465',
  })
  @IsNotEmpty()
  @IsNumberString()
  @Length(3, 5)
  pin: string;
}

export class SignupWithPasswordDto extends SignupDto {
  @ApiProperty({
    type: Number,
    description: "The user's login password",
    example: 'John@123',
  })
  @IsNotEmpty()
  @IsString()
  @IsStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minNumbers: 1,
    minSymbols: 1,
    minUppercase: 1,
  })
  password: string;
}
