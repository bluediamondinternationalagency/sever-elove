import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { QuestionState } from '@prisma/client';
import { UserEntity } from '../users/users.entity';

export class QuestionEntity {
  @ApiProperty({ example: 'ck2d44c5e0v730752c2r3bq0i' })
  id: string;

  @ApiProperty({
    example: 'My first question',
    description: 'The content of the question',
  })
  content: string;

  @ApiProperty({
    example: QuestionState.SUBMITTED,
    enum: QuestionState,
  })
  state: QuestionState;

  @ApiProperty({
    example: false,
    description: "Whether the question's author is an admin",
  })
  postedByAdmin: boolean;

  @ApiPropertyOptional({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description:
      'ID of the admin that reviewed/approved/rejected the question (only present on questions not created by an admin)',
  })
  reviewerId?: string;

  @ApiPropertyOptional({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description: "ID of the question's author",
  })
  authorId?: string;

  @ApiProperty({
    example: '2021-01-01T00:00:00.000Z',
    description: 'Date when the question was created',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2021-01-01T00:00:00.000Z',
    description: 'Date when the question was last updated',
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description:
      'The ID of the user who made the question (only present on questions not created by an admin)',
  })
  userId?: string;

  @ApiProperty({
    example: { answers: 3 },
    description: 'Count of answers on the question',
  })
  _count: {
    answers: 0;
  };

  @ApiPropertyOptional({
    description:
      'The author of the question (only present on questions not made by an admin)',
  })
  author?: UserEntity;
}

export class AnswerEntity {
  @ApiProperty({ example: 'ck2d44c5e0v730752c2r3bq0i' })
  id: string;

  @ApiProperty({
    example: 'My first answer',
    description: 'The content of the answer',
  })
  content: string;

  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  questionId: string;

  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  authorId: string;

  @ApiProperty({
    example: '2021-01-01T00:00:00.000Z',
    description: 'Date when the answer was created',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2021-01-01T00:00:00.000Z',
    description: 'Date when the answer was last updated',
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    description: 'The author of the answer',
  })
  author: UserEntity;
}
