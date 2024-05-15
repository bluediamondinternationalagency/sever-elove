import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Gender } from '@prisma/client';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumberString,
  IsOptional,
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
  @ApiPropertyOptional({
    type: String,
    description: "The user's phone number",
    example: '+2349056748873',
  })
  @IsOptional()
  @IsString()
  @IsPhoneNumber('NG')
  phoneNumber?: string;

  @ApiPropertyOptional({
    type: String,
    description: "The user's email",
    example: 'junaidaaliyah260@gmail.com',
  })
  @IsOptional()
  @IsString()
  @IsEmail()
  email?: string;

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
    enum: Gender,
    description: "The user's gender",
    example: Object.values(Gender)[0],
  })
  @IsNotEmpty()
  @IsEnum(Gender)
  gender: Gender;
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

export class ForgotCredentialsDto {
  @ApiPropertyOptional({
    type: String,
    description: "The user's phone number",
    example: '+2349056748873',
  })
  @IsOptional()
  @IsString()
  @IsPhoneNumber('NG')
  phoneNumber?: string;

  @ApiPropertyOptional({
    type: String,
    description: "The user's email",
    example: 'example@gmail.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;
}

export class VerifyResetCredentialsRequestDto {
  @ApiPropertyOptional({
    type: String,
    description: "The user's phone number",
    example: '+2349056748873',
  })
  @IsOptional()
  @IsString()
  @IsPhoneNumber('NG')
  phoneNumber?: string;

  @ApiPropertyOptional({
    type: String,
    description: "The user's email",
    example: 'example@gmail.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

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

export class ResetPinDto {
  @ApiPropertyOptional({
    type: String,
    description: "The user's phone number",
    example: '+2349056748873',
  })
  @IsOptional()
  @IsString()
  @IsPhoneNumber('NG')
  phoneNumber?: string;

  @ApiPropertyOptional({
    type: String,
    description: "The user's email",
    example: 'example@gmail.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    type: String,
    description: 'The new login pin',
    example: '3465',
  })
  @IsNotEmpty()
  @IsNumberString()
  @Length(3, 5)
  pin: string;
}

export class ResetPasswordDto {
  @ApiPropertyOptional({
    type: String,
    description: "The user's phone number",
    example: '+2349056748873',
  })
  @IsOptional()
  @IsString()
  @IsPhoneNumber('NG')
  phoneNumber?: string;

  @ApiPropertyOptional({
    type: String,
    description: "The user's email",
    example: 'example@gmail.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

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
