import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FeedPostState } from '@prisma/client';
import { UserEntity } from '../users/users.entity';

export class FeedPostEntity {
  @ApiProperty({ example: 'ck2d44c5e0v730752c2r3bq0i' })
  id: string;

  @ApiProperty({
    example: 'My first post',
    description: 'The content of the post',
  })
  content: string;

  @ApiProperty({
    example: FeedPostState.SUBMITTED,
    enum: FeedPostState,
  })
  state: FeedPostState;

  @ApiProperty({
    example: false,
    description: "Whether the post's author is an admin",
  })
  postedByAdmin: boolean;

  @ApiPropertyOptional({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description:
      'ID of the admin that reviewed/approved/rejected the post (only present on posts not created by an admin)',
  })
  reviewerId?: string;

  @ApiPropertyOptional({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description: "ID of the post's author",
  })
  authorId?: string;

  @ApiProperty({
    example: '2021-01-01T00:00:00.000Z',
    description: 'Date when the post was created',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2021-01-01T00:00:00.000Z',
    description: 'Date when the post was last updated',
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description:
      'The ID of the user who made the post (only present on posts not created by an admin)',
  })
  userId?: string;

  @ApiProperty({
    example: { comments: 3 },
    description: 'Count of comments on the post',
  })
  _count: {
    comments: 0;
  };

  @ApiPropertyOptional({
    description:
      'The author of the post (only present on posts not made by an admin)',
  })
  author?: UserEntity;
}

export class FeedCommentEntity {
  @ApiProperty({ example: 'ck2d44c5e0v730752c2r3bq0i' })
  id: string;

  @ApiProperty({
    example: 'My first comment',
    description: 'The content of the comment',
  })
  content: string;

  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  postId: string;

  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  authorId: string;

  @ApiProperty({
    example: '2021-01-01T00:00:00.000Z',
    description: 'Date when the comment was created',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2021-01-01T00:00:00.000Z',
    description: 'Date when the comment was last updated',
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    description: 'The author of the comment',
  })
  author: UserEntity;
}
