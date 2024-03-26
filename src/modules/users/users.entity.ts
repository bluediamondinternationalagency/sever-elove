import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  Gender,
  Plan,
  Prospect,
  Religion,
  TakeOnReligion,
} from '@prisma/client';

// TODO: Update swagger documentation for these entities
class ProfileEntity {
  id: string;
  userId: string;
  profession?: string;
  dob?: string;
  location?: string;
  preferredAgeRange?: string;
  preferredLocationRadius?: number;
  visibleAgeRange?: string;
  visibleLocationRadius?: string;
  uploads?: string[];
  profileAudio?: string;
  prospect?: Prospect;
  religion?: Religion;
  takeOnReligion?: TakeOnReligion;
}

class UserGestureEntity {
  id: string;
  userId: string;
  breakdown: JSON;
  total: number;
}

class MaterialPointsEntity {
  id: string;
  userId: string;
  breakdown: JSON;
  total: number;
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
    example: 'MALE',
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
    example: 'PREMIUM',
  })
  plan: Plan;

  @ApiProperty({
    description: 'Overview of gesture points the user has',
  })
  gestureOverview: UserGestureEntity;

  @ApiPropertyOptional({
    description: "Overview of user's material points",
  })
  materialPoints?: MaterialPointsEntity;

  @ApiPropertyOptional({
    description: 'Secondary details about the user',
  })
  profile?: ProfileEntity;
}
