import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Gender, Plan } from '@prisma/client';
import { AdminEntity } from '../admins/admins.entity';
import { ReportEntity } from '../reports/reports.entity';
import { Prospect, Religion, TakeOnReligion } from './types';

class BasicDetailsEntity {
  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  id: string;

  @ApiProperty({
    description: 'The ID of the user these details belongs to',
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  userId: string;

  @ApiPropertyOptional({
    description: 'The profession of the user',
    example: 'Software Engineer',
  })
  profession?: string;

  @ApiPropertyOptional({
    description: 'The date of birth of the user',
    example: '1990-01-01',
  })
  dob?: string;

  @ApiPropertyOptional({
    description: "The user's location longitude",
    example: 38.2,
  })
  longitude: number;

  @ApiPropertyOptional({
    description: "The user's location latitude",
    example: 38.2,
  })
  latitude: number;

  @ApiPropertyOptional({
    description: 'The state the user resides in',
    example: 'Kaduna',
  })
  state?: string;

  @ApiPropertyOptional({
    description: 'The preferred age range of users to match with',
    example: '18-25',
  })
  preferredAgeRange?: string;

  @ApiProperty({
    description:
      'The preferred location radius for users to match with (in meters)',
    example: 10,
  })
  preferredLocationRadius: number;

  @ApiPropertyOptional({
    description: 'The URLs of uploaded images of the user',
    example: ['https://example.com/profile_picture.jpg'],
  })
  uploads?: string[];

  @ApiPropertyOptional({
    description: 'The audio file URL of the user (e.g. voice recording)',
    example: 'https://example.com/audio_recording.mp3',
  })
  profileAudio?: string;

  @ApiPropertyOptional({
    description: 'The prospect of the user',
    example: Object.values(Prospect)[0],
    enum: Prospect,
  })
  prospect?: Prospect;

  @ApiPropertyOptional({
    description: 'The religion of the user',
    example: Object.values(Religion)[0],
    enum: Religion,
  })
  religion?: Religion;

  @ApiPropertyOptional({
    description: "The user's take on religion",
    example: Object.values(TakeOnReligion)[0],
    enum: TakeOnReligion,
  })
  takeOnReligion?: TakeOnReligion;

  @ApiPropertyOptional({
    description: "The user's basic profile completion level (in percentage)",
    example: 50,
  })
  completion: number;

  @ApiProperty({
    description: "Whether the user's account has been deleted or not",
    example: false,
  })
  deleted: false;

  @ApiProperty({
    example: new Date(),
  })
  createdAt: Date;

  @ApiProperty({
    example: new Date(),
  })
  updatedAt: Date;
}

class AdvancedDetailsEntity {
  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  id: string;

  @ApiProperty({
    description: 'The ID of the user these details belongs to',
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  userId: string;

  @ApiProperty({
    description: "The user's top personality traits",
    example: [
      'Extroversion',
      'Conscientiousness',
      'Agreeableness',
      'Neuroticism',
    ],
  })
  personalCharacteristics: string[];

  @ApiPropertyOptional({
    description: "The user's height in cm",
    example: 175,
  })
  height?: number;

  @ApiPropertyOptional({
    description: "The user's weight in kg",
    example: 75.3,
  })
  weight?: number;

  @ApiPropertyOptional({
    description: "The user's hair color",
    example: 'Black',
  })
  hairColor?: string;

  @ApiPropertyOptional({
    description: "The user's eye color",
    example: 'Blue',
  })
  eyeColor?: string;

  @ApiPropertyOptional({
    description: "The user's body type",
    example: 'Slim',
  })
  bodyType?: string;

  @ApiPropertyOptional({
    description: "The user's genotype",
    example: 'AA',
  })
  genotype?: string;

  @ApiPropertyOptional({
    description: "The user's blood group",
    example: 'O+',
  })
  bloodGroup?: string;

  @ApiPropertyOptional({
    description: "The user's skin tone",
    example: 'Fair',
  })
  skinTone?: string;

  @ApiPropertyOptional({
    description: "The user's country of origin",
    example: 'Nigeria',
  })
  countryOfOrigin?: string;

  @ApiPropertyOptional({
    description: "The user's state of origin",
    example: 'Lagos',
  })
  stateOfOrigin?: string;

  @ApiPropertyOptional({
    description: "The user's local government area",
    example: 'Ikeja',
  })
  localGovArea?: string;

  @ApiProperty({
    description: 'Languages the user speaks',
    example: ['English', 'Hausa', 'Yoruba'],
  })
  languagesSpoken: string[];

  @ApiPropertyOptional({
    description: "The user's marital status",
    example: 'Married',
  })
  maritalStatus?: string;

  @ApiPropertyOptional({
    description: 'Number of children the user has',
    example: 2,
  })
  numChildren?: number;

  @ApiPropertyOptional({
    description: "The user's advanced profile completion level (in percentage)",
    example: 50,
  })
  completion: number;

  @ApiProperty({
    example: new Date(),
  })
  createdAt: Date;

  @ApiProperty({
    example: new Date(),
  })
  updatedAt: Date;
}

class UserGestureEntity {
  @ApiProperty({
    description: 'Auto-generated user gesture id (cuid)',
    example: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
  })
  id: string;

  @ApiProperty({
    description: 'The user id that owns this gesture',
    example: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
  })
  userId: string;

  @ApiProperty({
    description: 'The breakdown of gesture types of the user',
    example: {
      wave: 10,
      heart: 5,
      rose: 5,
    },
  })
  breakdown: JSON;

  @ApiProperty({
    description: 'The total number of gestures the user has',
    example: 20,
  })
  total: number;

  @ApiProperty({
    description: "The last time the user's gestures were replenished",
    example: new Date(),
  })
  lastReplenishDate: Date;

  @ApiProperty({
    description: 'User gestures creation date',
    example: new Date(),
  })
  createdAt: Date;

  @ApiProperty({
    description: 'User gestures last update date',
    example: new Date(),
  })
  updatedAt: Date;
}

class MaterialPointsEntity {
  @ApiProperty({
    description: 'Auto-generated user material points id (cuid)',
    example: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
  })
  id: string;

  @ApiProperty({
    description: 'The user id that owns this material points',
    example: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
  })
  userId: string;

  @ApiProperty({
    description: 'The breakdown of material points types of the user',
    example: {
      loving: 20,
      charming: 50,
    },
  })
  breakdown: JSON;

  @ApiProperty({
    description: 'The total number of gestures the user has',
    example: 20,
  })
  total: number;

  @ApiProperty({
    description: 'Material points creation date',
    example: new Date(),
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Material point last update date',
    example: new Date(),
  })
  updatedAt: Date;
}

class UserRecommendationFilterEntity {
  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  id: string;

  @ApiProperty({
    description: 'The ID of the user these details belongs to',
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  userId: string;

  @ApiProperty({
    description: "The user's top personality traits",
    example: [
      'Extroversion',
      'Conscientiousness',
      'Agreeableness',
      'Neuroticism',
    ],
  })
  personalityTraits: string[];

  @ApiPropertyOptional({
    description: 'The preferred age range of users to match with',
    example: '18-25',
  })
  ageRange?: string;

  @ApiPropertyOptional({
    description: "The preferred height range of users to match with (in cm's)",
    example: '181-256',
  })
  heightRange?: string;

  @ApiPropertyOptional({
    description: "The preferred weight range of users to match with (in kg's)",
    example: '50-100',
  })
  weightRange?: string;

  @ApiPropertyOptional({
    description: "The user's hair color",
    example: 'Black',
  })
  hairColor?: string;

  @ApiPropertyOptional({
    description: "The user's eye color",
    example: 'Blue',
  })
  eyeColor?: string;

  @ApiPropertyOptional({
    description: "The user's body type",
    example: 'Slim',
  })
  bodyType?: string;

  @ApiPropertyOptional({
    description: "The user's genotype",
    example: 'AA',
  })
  genotype?: string;

  @ApiPropertyOptional({
    description: "The user's blood group",
    example: 'O+',
  })
  bloodGroup?: string;

  @ApiPropertyOptional({
    description: "The user's skin tone",
    example: 'Fair',
  })
  skinTone?: string;

  @ApiPropertyOptional({
    description: "The user's state of origin",
    example: 'Lagos',
  })
  stateOfOrigin?: string;

  @ApiPropertyOptional({
    description: 'Lamguage recommendations must speak',
    example: 'English',
  })
  mustSpeak?: string;

  @ApiPropertyOptional({
    description: "The user's marital status",
    example: 'Married',
  })
  maritalStatus?: string;

  @ApiPropertyOptional({
    description: 'Number of children the user has',
    example: 2,
  })
  numChildren?: number;

  @ApiProperty({
    example: new Date(),
  })
  createdAt: Date;

  @ApiProperty({
    example: new Date(),
  })
  updatedAt: Date;
}

export class UserEntity {
  @ApiProperty({
    description: 'Auto-generated user id (cuid)',
    example: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
  })
  id: string;

  @ApiProperty({
    description: "User's email",
    example: 'johndoe@gmail.com',
  })
  email: string;

  @ApiProperty({
    description: "User's phone number",
    example: '+2349089102983',
  })
  phoneNumber: string;

  @ApiProperty({
    description: "User's full name",
    example: 'John Doe',
  })
  name: string;

  @ApiProperty({
    description: "User's gender, can either be MALE or FEMALE",
    example: Object.values(Gender)[0],
    enum: Gender,
  })
  gender: Gender;

  @ApiProperty({
    description: "User's profile visibility percentage",
    example: 10,
  })
  profileVisibility: number;

  @ApiProperty({
    description:
      'Usage plan user is currently on, can either be FREE or PREMIUM',
    example: Object.values(Plan)[0],
    enum: Plan,
  })
  plan: Plan;

  @ApiPropertyOptional({
    description: 'Users this user has blocked',
  })
  blockedUsers?: UserEntity[];

  @ApiPropertyOptional({
    description: 'Users that have blocked this user',
  })
  blockedBy?: UserEntity[];

  @ApiProperty({
    description: 'Overview of gesture points the user has',
  })
  gestureOverview: UserGestureEntity;

  @ApiPropertyOptional({
    description: "Overview of user's material points",
  })
  materialPoints?: MaterialPointsEntity;

  @ApiPropertyOptional({
    description: 'Basic details about the user',
  })
  basicDetails?: BasicDetailsEntity;

  @ApiPropertyOptional({
    description: 'Advanced details about the user',
  })
  advancedDetails?: AdvancedDetailsEntity;

  @ApiPropertyOptional({
    description: 'User recommendation filter',
  })
  recommendationFilter?: UserRecommendationFilterEntity;

  @ApiPropertyOptional({
    description: 'Reports submitted by this user',
  })
  reportsSubmitted?: ReportEntity[];

  @ApiPropertyOptional({
    description: 'Reports received against this user',
  })
  reportsReceived?: ReportEntity[];

  @ApiProperty({
    description: 'Whether the user is suspended',
    example: false,
  })
  suspended: boolean;

  @ApiPropertyOptional({
    description: 'ID of admin who suspended the user',
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  suspendedById?: string;

  @ApiPropertyOptional({
    description: 'When the user was suspended',
    example: '2023-01-01T00:00:00.000Z',
  })
  suspendedAt?: Date;

  @ApiPropertyOptional({
    description: 'Admin who suspended the user',
    type: () => AdminEntity,
  })
  suspendedBy?: AdminEntity;
}
