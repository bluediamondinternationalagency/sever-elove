import {
  Injectable,
  NotFoundException,
  NotImplementedException,
} from '@nestjs/common';
import { FeedPostState } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FeedsService {
  constructor(private readonly prismaService: PrismaService) {}

  async getFeed(userId: string) {
    // Fetch all records in a single query
    const feedPosts = await this.prismaService.feedPost.findMany({
      where: {
        state: {
          not: FeedPostState.REJECTED,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Filter and sort the posts
    const sortedPosts = feedPosts
      .filter((post) => {
        // Keep the current user's posts and approved posts from other users
        return (
          post.authorId === userId || post.state === FeedPostState.APPROVED
        );
      })
      .sort((a, b) => {
        if (a.authorId === userId && b.authorId !== userId) {
          // Current user's posts come before other users' posts
          return -1;
        }
        if (a.authorId !== userId && b.authorId === userId) {
          // Other users' posts come after current user's posts
          return 1;
        }
        if (a.authorId === userId && b.authorId === userId) {
          // For current user's posts, records in review/submitted come first
          if (
            a.state === FeedPostState.UNDER_REVIEW &&
            b.state !== FeedPostState.UNDER_REVIEW
          ) {
            return -1;
          }
          if (
            a.state !== FeedPostState.UNDER_REVIEW &&
            b.state === FeedPostState.UNDER_REVIEW
          ) {
            return 1;
          }
        }

        // Fallback to sorting by creation date in descending order
        return b.createdAt.getTime() - a.createdAt.getTime();
      });

    return sortedPosts;
  }

  async getPostById(id: string) {
    return this.prismaService.feedPost.findUnique({
      where: { id },
    });
  }

  async getPostsByUserId(userId: string) {
    return this.prismaService.feedPost.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getCommentById(id: string) {
    return this.prismaService.feedComment.findUnique({
      where: { id },
    });
  }

  async getCommentsByPostId(postId: string) {
    const post = await this.prismaService.feedPost.findUnique({
      where: { id: postId },
      include: { comments: true },
    });
    if (!post) throw new NotFoundException('Post not found');

    return post.comments;
  }

  async createPost(userId: string, dto: any) {
    console.log(userId, dto);
    throw new NotImplementedException();
  }
  async createComment(userId: string, dto: any) {
    console.log(userId, dto);
    throw new NotImplementedException();
  }

  async editPost(id: string, dto: any, userId?: string) {
    console.log(id, userId, dto);
    throw new NotImplementedException();
  }
  async editComment(id: string, dto: any, userId?: string) {
    console.log(id, userId, dto);
    throw new NotImplementedException();
  }

  async deletePost(id: string, userId?: string) {
    const post = await this.prismaService.feedPost.findUnique({
      where: { id },
    });
    if (!post) throw new NotFoundException('Post not found');

    if (userId && post.authorId !== userId)
      throw new NotFoundException(
        'You do not have permission to delete this post',
      );
    await this.prismaService.feedPost.delete({ where: { id } });
  }

  async deleteComment(id: string, userId?: string) {
    const comment = await this.prismaService.feedComment.findUnique({
      where: { id },
    });
    if (!comment) throw new NotFoundException('Comment not found');

    if (userId && comment.authorId !== userId)
      throw new NotFoundException(
        'You do not have permission to delete tis ocmment',
      );
    await this.prismaService.feedComment.delete({ where: { id } });
  }
}
