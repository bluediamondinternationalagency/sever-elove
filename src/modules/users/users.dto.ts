import { ApiPropertyOptional } from '@nestjs/swagger';
import { Prospect, Religion, TakeOnReligion } from '@prisma/client';
import {
  IsArray,
  IsDate,
  IsEmail,
  IsIn,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  IsStrongPassword,
  IsUrl,
  Length,
  Matches,
  Min,
} from 'class-validator';

export class UpdatePrimaryDetailsDto {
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
}

export class UpdateSecondaryDetailsDto {
  @ApiPropertyOptional({
    type: Date,
    description: "User's date of birth",
    example: '1998-03-25T20:40:43.900Z',
  })
  @IsOptional()
  @IsDate()
  dob?: Date;

  @ApiPropertyOptional({
    type: String,
    description: "User's profession",
    example: 'Software Engineer',
  })
  @IsOptional()
  @IsString()
  profession: string;

  @ApiPropertyOptional({
    type: Number,
    description: 'The location of the user',
    example: 10,
  })
  @IsOptional()
  @IsNumber()
  location: number;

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
    type: Number,
    description: 'The maximum location radius of people the user wants to see',
    example: 10,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  preferredLocationRadius?: number;

  @ApiPropertyOptional({
    type: String,
    description: '23-27',
    example: 'The age range of people the user wants to be visible to',
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{2}-\d{2}$/, {
    message:
      "Invalid preferred age range format. Please use the format '00-00'",
  })
  visibleAgeRange?: string;

  @ApiPropertyOptional({
    type: Number,
    description:
      'The maximum location radius of people the user wants to be visible to',
    example: 10,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  visibleLocationRadius?: number;

  @ApiPropertyOptional({
    type: String,
    description: "URL's to uploaded profile audio",
    example: 'https://example.com/audio.wav',
  })
  @IsOptional()
  @IsString()
  @IsUrl()
  profileAudio?: string;

  @ApiPropertyOptional({
    description: "User's relationship prospect",
    example: Object.values(Prospect)[0],
  })
  @IsOptional()
  @IsIn(Object.values(Prospect))
  prospect?: Prospect;

  @ApiPropertyOptional({
    description: "User's religion",
    example: Object.values(Religion)[0],
  })
  @IsOptional()
  @IsIn(Object.values(Religion))
  religion?: Religion;

  @ApiPropertyOptional({
    description: "User's take on religion",
    example: Object.values(TakeOnReligion)[0],
  })
  @IsOptional()
  @IsIn(Object.values(TakeOnReligion))
  takeOnReligion?: TakeOnReligion;

  @ApiPropertyOptional({
    type: [String],
    description: "URL's to user uploaded files",
    example: ['https://example.com/file1.jpg', 'https://example.com/file2.jpg'],
  })
  @IsOptional()
  @IsArray()
  @IsUrl(undefined, { each: true })
  uploads?: string[];
}
