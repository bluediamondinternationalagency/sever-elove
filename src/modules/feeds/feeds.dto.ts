import { ApiProperty } from '@nestjs/swagger';
import { IsEmpty, IsNotEmpty, IsString } from 'class-validator';

export class PostDto {
  @IsEmpty()
  authorId: string;

  @ApiProperty({
    example: 'My first post',
    description: 'The content of the post',
  })
  @IsNotEmpty()
  @IsString()
  content: string;
}

export class EditPostDto extends PostDto {
  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description: 'The ID of the post',
  })
  @IsNotEmpty()
  @IsString()
  postId: string;
}

export class CommentDto {
  @IsEmpty()
  authorId: string;

  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description: 'The ID of the post',
  })
  @IsNotEmpty()
  @IsString()
  postId: string;

  @ApiProperty({
    example: 'My first comment',
    description: 'The content of the comment',
  })
  @IsNotEmpty()
  @IsString()
  content: string;
}

export class EditCommentDto {
  @IsEmpty()
  authorId: string;

  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description: 'The ID of the comment',
  })
  @IsNotEmpty()
  @IsString()
  commentId: string;

  @ApiProperty({
    example: 'My first comment',
    description: 'The content of the comment',
  })
  @IsNotEmpty()
  @IsString()
  content: string;
}
