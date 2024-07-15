import { ApiProperty } from '@nestjs/swagger';
import { IsEmpty, IsNotEmpty, IsString } from 'class-validator';
export class QuestionDto {
  @IsEmpty()
  authorId: string;

  @ApiProperty({
    example: 'My first question',
    description: 'The content of the question',
  })
  @IsNotEmpty()
  @IsString()
  content: string;
}

export class EditQuestionDto extends QuestionDto {
  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description: 'The ID of the question',
  })
  @IsNotEmpty()
  @IsString()
  questionId: string;
}

export class AnswerDto {
  @IsEmpty()
  authorId: string;

  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description: 'The ID of the question',
  })
  @IsNotEmpty()
  @IsString()
  questionId: string;

  @ApiProperty({
    example: 'My first answer',
    description: 'The content of the answer',
  })
  @IsNotEmpty()
  @IsString()
  content: string;
}

export class EditAnswerDto {
  @IsEmpty()
  authorId: string;

  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description: 'The ID of the answer',
  })
  @IsNotEmpty()
  @IsString()
  answerId: string;

  @ApiProperty({
    example: 'My first answer',
    description: 'The content of the answer',
  })
  @IsNotEmpty()
  @IsString()
  content: string;
}
