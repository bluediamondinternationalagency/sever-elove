import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsEmail,
  IsNumberString,
  Length,
  IsDateString,
  Matches,
  IsStrongPassword,
} from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({
    type: String,
    description: 'New email address',
    example: 'juliadoe@gmail.com',
  })
  @IsOptional()
  @IsString()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    type: String,
    description: 'New pin',
    example: '4532',
  })
  @IsOptional()
  @IsNumberString()
  @Length(4, 4)
  pin?: string;

  @ApiPropertyOptional({
    type: Date,
    description: "User's date of birth",
    example: '02-03-1998',
  })
  @IsOptional()
  @IsDateString()
  dob?: Date;

  @ApiPropertyOptional({
    type: String,
    description: '23-27',
    example: "User's preferred age range",
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{2}-\d{2}$/, {
    message:
      "Invalid preferred age range format. Please use the format '00-00'",
  })
  preferredAgeRange?: string;

  @ApiPropertyOptional({
    type: String,
    description: 'Password',
    example: 'John@123',
  })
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

  @ApiPropertyOptional({
    type: [String],
    description: "URL's to user uploaded files",
    example: ['https://example.com/file1.jpg', 'https://example.com/file2.jpg'],
  })
  @IsOptional()
  uploads: string[];
}
