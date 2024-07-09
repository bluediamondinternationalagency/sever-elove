import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class CreateDailyChallengeDto {
  @ApiProperty({
    example: 'Challenge title',
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({
    example: 'challenge/1',
    description: 'Route of the challenge',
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
  materialPoints: number;

  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description: 'The ID of material points to be awarded',
  })
  @IsNotEmpty()
  @IsString()
  materialPointId: string;
}
