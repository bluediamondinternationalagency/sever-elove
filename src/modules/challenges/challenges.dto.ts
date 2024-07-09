import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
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
