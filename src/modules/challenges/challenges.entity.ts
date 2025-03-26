import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ChallengeType } from '@prisma/client';
import { PaginationMetaEntity } from '../core/core.entity';
import { UserEntity } from '../users/users.entity';

export class ChallengeEntity {
  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  id: string;

  @ApiProperty({
    example: 'Challenge title',
    description: 'The title of the challenge',
  })
  title: string;

  @ApiPropertyOptional({
    example: 'POST challenge/1',
    description: 'Route and method of the challenge (daily challenges only)',
  })
  action?: string;

  @ApiProperty({
    example: 1,
    description:
      'Number of times the action is to be performed to complete the challenge',
  })
  requiredActionCount: number;

  @ApiProperty({
    example: 'A bag of rice',
    examples: ['A bag of rice', '5'],
    description: 'The reward upon completing the challenge',
  })
  reward: string;

  @ApiProperty({
    example: true,
    description: 'Whether the challenge is active or not',
  })
  active: boolean;

  @ApiProperty({
    example: ChallengeType.LEADERBOARD_CHALLENGE,
    enum: ChallengeType,
    description: 'The type of challenge this is',
  })
  type: ChallengeType;

  @ApiPropertyOptional({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description:
      'The ID of the material point category to be awarded (daily challenges only)',
  })
  materialPointCategoryId?: string;

  @ApiPropertyOptional({
    example: false,
    description: 'Whether this challenge requires a partner to participate',
  })
  isDuoChallenge: boolean;

  @ApiPropertyOptional({
    example: 100,
    description:
      'Minimum material points required to participate in the challenge',
  })
  minMaterialPoints?: number;

  @ApiProperty({
    example: '2022-01-01T00:00:00.000Z',
    description: 'The date and time when the challenge ends',
  })
  endsBy: Date;

  @ApiProperty({
    example: '2022-01-01T00:00:00.000Z',
    description: 'The date and time when the challenge was created',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2022-01-01T00:00:00.000Z',
    description: 'The date and time when the challenge was last updated',
  })
  updatedAt: Date;
}

export class UserChallengeEntity {
  @ApiProperty({ example: 'ck2d44c5e0v730752c2r3bq0i' })
  id: string;

  @ApiProperty({ example: 'ck2d44c5e0v730752c2r3bq0i' })
  userId: string;

  @ApiProperty({ example: 'ck2d44c5e0v730752c2r3bq0i' })
  challengeId: string;

  @ApiProperty({
    example: 1,
    description:
      'The number of times the user has performed the challenge action',
  })
  actionCount?: number;

  @ApiProperty({
    example: true,
    description: 'Whether the user has completed the challenge or not',
  })
  completed?: boolean;

  @ApiProperty({
    example: true,
    description: 'Whether the user has claimed the challenge rewards or not',
  })
  claimed?: boolean;

  @ApiPropertyOptional({
    example: 345,
    description: 'The number of votes the user has gotten on this challenge',
  })
  votes: number;

  @ApiProperty({
    example: '2022-01-01T00:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2022-01-01T00:00:00.000Z',
  })
  updatedAt: Date;

  @ApiPropertyOptional({ description: 'The associated challenge' })
  challenge?: ChallengeEntity;

  @ApiPropertyOptional({ description: 'The associated user' })
  user?: UserEntity;
}

export class UserChallengeEntityWithRank extends UserChallengeEntity {
  @ApiProperty({
    example: '32',
    description: "The user's rank in the challenge",
  })
  rank: string;
}

export class PaginatedLeaderboardEntity {
  leaderboard: UserChallengeEntityWithRank;
  meta: PaginationMetaEntity;
}
