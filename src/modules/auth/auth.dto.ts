import { Gender } from '@prisma/client';
import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsPhoneNumber,
  IsString,
  IsStrongPassword,
  Length,
  Matches,
} from 'class-validator';

export class RequestOtpDto {
  @IsNotEmpty()
  @IsString()
  @IsPhoneNumber('NG')
  phoneNumber: string;
}

export class LoginWithOtpDto {
  @IsNotEmpty()
  @IsString()
  @IsPhoneNumber('NG')
  phoneNumber: string;

  @IsNotEmpty()
  @IsString()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsNumber()
  @Length(6, 6)
  otp: number;
}

export class SignupDto {}

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsNumberString()
  @Length(4, 4)
  pin?: string;

  @IsOptional()
  @IsDateString()
  dob?: Date;

  @IsOptional()
  @IsString()
  @Matches(/^\d{2}-\d{2}$/, {
    message:
      "Invalid preferred age range format. Please use the format '00-00'",
  })
  preferredAgeRange?: string;

  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @IsOptional()
  @IsString()
  @IsStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minNumbers: 1,
    minSymbols: 1,
    minUppercase: 1,
  })
  password?: string;

  @IsOptional()
  uploads: string[];
}
