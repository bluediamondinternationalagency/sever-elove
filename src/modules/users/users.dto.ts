import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsDate,
  IsEnum,
  IsIn,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Min,
  IsNotEmpty,
} from 'class-validator';
import { Prospect, Religion, TakeOnReligion } from './types';

export class UpdateRecommendationFilterDto {
  @ApiPropertyOptional({
    type: String,
    description: "User's preferred recommendation age range",
    example: '18-25',
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{2}-\d{2}$/, {
    message:
      "Invalid preferred age range format. Please use the format '00-00'",
  })
  ageRange?: string;

  @ApiPropertyOptional({
    type: String,
    description: "User's preferred recommendation height range",
    example: '160-180',
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{2||3}-\d{2||3}$/, {
    message:
      "Invalid preferred height range format. Please use the format '000-000'",
  })
  heightRange?: string;

  @ApiPropertyOptional({
    type: String,
    description: "User's preferred recommendation weight range",
    example: '50-100',
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{2||3}-\d{2||3}$/, {
    message:
      "Invalid preferred weight range format. Please use the format '000-000'",
  })
  weightRange?: string;

  @ApiPropertyOptional({
    type: String,
    description: "User's preferred recommendation marital status",
    example: 'Single',
  })
  @IsOptional()
  @IsString()
  maritalStatus?: string;

  @ApiPropertyOptional({
    type: Number,
    description: "User's preferred recommendation number of children",
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  numChildren?: number;

  @ApiPropertyOptional({
    type: String,
    description: "User's preferred recommendation state of origin",
    example: 'Lagos',
  })
  @IsOptional()
  @IsString()
  stateOfOrigin?: string;

  @ApiPropertyOptional({
    type: [String],
    description: "User's preferred recommendation personality traits",
    example: ['Friendly', 'Sociable'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  personalityTraits?: string[] = [];

  @ApiPropertyOptional({
    type: String,
    description: "User's preferred recommendation hair color",
    example: 'Black',
  })
  @IsOptional()
  @IsString()
  hairColor?: string;

  @ApiPropertyOptional({
    type: String,
    description: "User's preferred recommendation eye color",
    example: 'Blue',
  })
  @IsOptional()
  @IsString()
  eyeColor?: string;

  @ApiPropertyOptional({
    type: String,
    description: "User's preferred recommendation genotype",
    example: 'AA',
  })
  @IsOptional()
  @IsString()
  genotype?: string;

  @ApiPropertyOptional({
    type: String,
    description: "User's preferred recommendation body type",
    example: 'Slim',
  })
  @IsOptional()
  @IsString()
  bodyType?: string;

  @ApiPropertyOptional({
    type: String,
    description: "User's preferred recommendation skin tone",
    example: 'Light',
  })
  @IsOptional()
  @IsString()
  skinTone?: string;

  @ApiPropertyOptional({
    type: String,
    description: "Language user's recommendations must speak",
    example: 'English',
  })
  @IsOptional()
  @IsString()
  mustSpeak?: string;
}

export class UpdateBasicDetailsDto {
  @ApiPropertyOptional({
    type: String,
    description: "User's name",
    example: 'Julia Doe',
  })
  @IsOptional()
  @IsString()
  name?: string;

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
    description: "User's country of origin",
    example: 'Nigeria',
  })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({
    type: String,
    description: 'The state the user lives in',
    example: 'Kaduna',
  })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({
    description: 'The location longitude of the user',
    example: 34.4,
  })
  @IsOptional()
  @IsLongitude()
  longitude?: number;

  @ApiPropertyOptional({
    description: 'The location longitude of the user',
    example: 56.7,
  })
  @IsOptional()
  @IsLatitude()
  latitude?: number;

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
    description:
      'The maximum location radius of people the user wants to see (0 for no limit)',
    example: 10,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  preferredLocationRadius?: number;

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
    description: "The user's top personality traits",
    example: [
      'Extroversion',
      'Conscientiousness',
      'Agreeableness',
      'Neuroticism',
    ],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  personalCharacteristics?: string[];

  @ApiPropertyOptional({
    description: "The user's height in cm",
    example: 175,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  height?: number;

  @ApiPropertyOptional({
    description: "The user's weight in kg",
    example: 75.3,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  weight?: number;

  @ApiPropertyOptional({
    description: "The user's hair color",
    example: 'Black',
  })
  @IsOptional()
  @IsString()
  hairColor?: string;

  @ApiPropertyOptional({
    description: "The user's eye color",
    example: 'Blue',
  })
  @IsOptional()
  @IsString()
  eyeColor?: string;

  @ApiPropertyOptional({
    description: "The user's body type",
    example: 'Slim',
  })
  @IsOptional()
  @IsString()
  bodyType?: string;

  @ApiPropertyOptional({
    description: "The user's genotype",
    example: 'AA',
  })
  @IsOptional()
  @IsString()
  genotype?: string;

  @ApiPropertyOptional({
    description: "The user's blood group",
    example: 'O+',
    anyOf: [
      {
        type: 'string',
        enum: ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'],
      },
    ],
  })
  @IsOptional()
  @IsString()
  @IsIn(['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'])
  bloodGroup?: string;

  @ApiPropertyOptional({
    description: "The user's skin tone",
    example: 'Fair',
  })
  @IsOptional()
  @IsString()
  skinTone?: string;

  @ApiPropertyOptional({
    description: "The user's country of origin",
    example: 'Nigeria',
  })
  @IsOptional()
  @IsString()
  countryOfOrigin?: string;

  @ApiPropertyOptional({
    description: "The user's state of origin",
    example: 'Lagos',
  })
  @IsOptional()
  @IsString()
  stateOfOrigin?: string;

  @ApiPropertyOptional({
    description: "The user's local government area",
    example: 'Ikeja',
  })
  @IsOptional()
  @IsString()
  localGovArea?: string;

  @ApiPropertyOptional({
    description: 'Languages the user speaks',
    example: ['English', 'Hausa', 'Yoruba'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  languagesSpoken?: string[];

  @ApiPropertyOptional({
    description: "The user's marital status",
    example: 'Married',
  })
  @IsOptional()
  @IsString()
  maritalStatus?: string;

  @ApiPropertyOptional({
    description: 'Number of children the user has',
    example: 2,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  numChildren?: number;
}

export class SuspendUserDto {
  @ApiProperty({
    description:
      'Duration of suspension in days (leave empty for permanent suspension)',
    required: false,
    example: 30,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  durationDays?: number;

  @ApiProperty({
    description: 'Reason for suspension',
    example: 'Violation of community guidelines',
  })
  @IsString()
  @IsNotEmpty()
  reason: string;
}
