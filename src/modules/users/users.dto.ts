import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsDate,
  IsEmail,
  IsEnum,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Matches,
  Min,
} from 'class-validator';
import {
  Drinks,
  EducationLevel,
  Prospect,
  Religion,
  Smokes,
  TakeOnPets,
  TakeOnReligion,
} from './types';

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
}

export class UpdateBasicDetailsDto {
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
    type: String,
    description: 'The state the user lives in',
    example: 'Kaduna',
  })
  @IsOptional()
  @IsString()
  state: string;

  @ApiPropertyOptional({
    description: 'The location longitude of the user',
    example: 34.4,
  })
  @IsOptional()
  @IsLongitude()
  longitude: number;

  @ApiPropertyOptional({
    description: 'The location longitude of the user',
    example: 56.7,
  })
  @IsOptional()
  @IsLatitude()
  latitude: number;

  @ApiPropertyOptional({
    type: String,
    description: "User's preferred age range",
    example: '23-27',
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
    description: 'The age range of people the user wants to be visible to',
    example: '23-27',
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
    enum: Prospect,
    description: `User's relationship prospect`,
    example: Object.values(Prospect)[0],
  })
  @IsOptional()
  @IsEnum(Prospect)
  prospect?: Prospect;

  @ApiPropertyOptional({
    enum: Religion,
    description: `User's religion`,
    example: Object.values(Religion)[0],
  })
  @IsOptional()
  @IsEnum(Religion)
  religion?: Religion;

  @ApiPropertyOptional({
    enum: TakeOnReligion,
    description: `User's take on religion`,
    example: Object.values(TakeOnReligion)[0],
  })
  @IsOptional()
  @IsEnum(TakeOnReligion)
  takeOnReligion?: TakeOnReligion;

  @ApiPropertyOptional({
    type: String,
    description: 'Profile image url',
    example: 'https://example.com/image.png',
  })
  @IsOptional()
  @IsString()
  @IsUrl()
  profileImage?: string;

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

export class UpdateAdvancedDetailsDto {
  @ApiPropertyOptional({
    enum: EducationLevel,
    description: `User's highest education level`,
    example: Object.values(EducationLevel)[0],
  })
  @IsOptional()
  @IsEnum(EducationLevel)
  highestEducationLevel?: EducationLevel;

  @ApiPropertyOptional({
    type: String,
    description: 'The school the user attended',
    example: 'University of XYZ',
  })
  @IsOptional()
  @IsString()
  school?: string;

  @ApiPropertyOptional({
    enum: Drinks,
    description: `Whether the user drinks or not`,
    example: Object.values(Drinks)[0],
  })
  @IsOptional()
  @IsString()
  @IsEnum(Drinks)
  drinks?: Drinks;

  @ApiPropertyOptional({
    enum: Smokes,
    description: `Whether the user smokes or not`,
    example: Object.values(Smokes)[0],
  })
  @IsOptional()
  @IsString()
  @IsEnum(Smokes)
  smokes?: Smokes;

  @ApiPropertyOptional({
    enum: TakeOnPets,
    description: `Whether the user likes pets or not`,
    example: Object.values(TakeOnPets)[0],
  })
  @IsOptional()
  @IsString()
  @IsEnum(TakeOnPets)
  likesPets?: TakeOnPets;
}
