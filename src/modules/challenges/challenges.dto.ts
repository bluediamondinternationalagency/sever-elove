import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Min,
  MinDate,
  MinLength,
} from 'class-validator';

export class CreateDailyChallengeDto {
  @ApiProperty({
    example: 'Challenge title',
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({
    example: 'POST challenge/1',
    description: 'Route and method of the challenge',
  })
  @IsNotEmpty()
  @IsString()
  action: string;

  @ApiProperty({
    example: 1,
    description:
      'Number of times the action is to be performed to complete the challenge',
  })
  @IsNumber()
  @Min(1)
  requiredActionCount: number = 1;

  @ApiProperty({
    example: 1,
    description:
      'Number of material points to be awarded upon completing the challenge',
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  reward: number;

  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description: 'The ID of material points to be awarded',
  })
  @IsNotEmpty()
  @IsString()
  materialPointCategoryId: string;
}

export class CreateLeaderboardChallengeDto {
  @ApiProperty({
    example: 'Challenge title',
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({
    example: 'A fancy spa',
    description: 'The reward the gets for winning this challenge',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(1)
  reward: string;

  @ApiProperty({
    type: String,
    description: 'Challenge cover image',
    example: 'https://example.com/file1.jpg',
  })
  @IsNotEmpty()
  @IsString()
  @IsUrl()
  image: string;

  @ApiProperty({
    example: new Date(),
    description: 'When the challenge is supposed to end',
  })
  @IsNotEmpty()
  @IsDate()
  @MinDate(new Date(), { message: 'Challenge end date must be in the future' })
  endsBy: Date;

  @ApiPropertyOptional({
    example: false,
    description: 'Whether this is a duo challenge or not',
  })
  @IsOptional()
  @IsBoolean()
  isDuoChallenge?: boolean;

  @ApiPropertyOptional({
    example: 100,
    description: 'Minimum material points required to participate',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minMaterialPoints?: number;
}

export class EditDailyChallengeDto {
  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  @IsNotEmpty()
  @IsString()
  challengeId: string;

  @ApiPropertyOptional({
    example: 'Challenge title',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({
    example: 'POST challenge/1',
    description: 'Route and method of the challenge',
  })
  @IsOptional()
  @IsString()
  action?: string;

  @ApiPropertyOptional({
    example: 1,
    description:
      'Number of times the action is to be performed to complete the challenge',
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  requiredActionCount?: number = 1;

  @ApiPropertyOptional({
    example: 1,
    description:
      'Number of material points to be awarded upon completing the challenge',
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  reward?: number;

  @ApiPropertyOptional({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description: 'The ID of material points to be awarded',
  })
  @IsOptional()
  @IsString()
  materialPointCategoryId?: string;
}

export class EditLeaderboardChallengeDto {
  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  @IsNotEmpty()
  @IsString()
  challengeId: string;

  @ApiPropertyOptional({
    example: 'Challenge title',
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({
    example: 'A fancy spa',
    description: 'The reward the gets for winning this challenge',
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  reward?: string;

  @ApiPropertyOptional({
    type: String,
    description: 'Challenge cover image',
    example: 'https://example.com/file1.jpg',
  })
  @IsOptional()
  @IsString()
  @IsUrl()
  image?: string;

  @ApiPropertyOptional({
    example: new Date(),
    description: 'When the challenge is supposed to end',
  })
  @IsOptional()
  @IsDate()
  @MinDate(new Date(), { message: 'Challenge end date must be in the future' })
  endsBy?: Date;
}

export class VoteForUserDto {
  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  @IsNotEmpty()
  @IsString()
  userId: string;

  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  @IsNotEmpty()
  @IsString()
  challengeId: string;
}

export class SendChallengePartnershipRequestDto {
  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  @IsNotEmpty()
  @IsString()
  partnerId: string;

  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  @IsNotEmpty()
  @IsString()
  challengeId: string;
}

export class RespondToChallengePartnershipRequestDto {
  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  @IsNotEmpty()
  @IsString()
  requestId: string;

  @ApiProperty({
    example: true,
  })
  @IsBoolean()
  accept: boolean;
}
