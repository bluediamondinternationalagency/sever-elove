import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FeedPostState, Role } from '@prisma/client';
import { AdminsService } from '../admins/admins.service';
import { BaseService } from '../core/base.service';
import {
  NotificationsService,
  NotificationType,
} from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { CommentDto, EditCommentDto, EditPostDto, PostDto } from './feeds.dto';

@Injectable()
export class FeedsService extends BaseService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly adminsService: AdminsService,
    private readonly notificationsService: NotificationsService,
  ) {
    super();
  }

  async getFeed({
    userId,
    role,
    page,
    limit,
  }: {
    userId: string;
    role: Role;
    page: number;
    limit: number;
  }) {
    const feedPosts = await this.prismaService.feedPost.findMany({
      where: {
        state: {
          not: FeedPostState.REJECTED,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        _count: {
          select: {
            comments: true,
          },
        },
        author: {
          select: {
            id: true,
            name: true,
            basicDetails: true,
            materialPoints: true,
          },
        },
      },
    });

    // Filter and sort the posts
    const sortedPosts = feedPosts
      .filter((post) => {
        // Keep the current user's posts and approved posts from other users or keep all posts for admins
        return (
          role !== Role.USER ||
          post.authorId === userId ||
          post.state === FeedPostState.APPROVED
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

    // Implement pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const posts = sortedPosts.slice(startIndex, endIndex);

    return {
      posts,
      meta: this.getPagination(posts.length, feedPosts.length, page, limit),
    };
  }

  async getPostById(id: string) {
    return this.prismaService.feedPost.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            comments: true,
          },
        },
        author: {
          select: {
            id: true,
            name: true,
            basicDetails: true,
            materialPoints: true,
          },
        },
      },
    });
  }

  async getPostsByUserId(userId: string, page: number, limit: number) {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
      include: {
        feedPosts: {
          orderBy: { createdAt: 'desc' },
          include: {
            _count: {
              select: {
                comments: true,
              },
            },
            author: {
              select: {
                id: true,
                name: true,
                basicDetails: true,
                materialPoints: true,
              },
            },
          },
        },
        _count: {
          select: {
            feedPosts: true,
          },
        },
      },
    });
    if (!user) throw new NotFoundException('User not found');

    return {
      posts: user.feedPosts,
      meta: this.getPagination(
        user.feedPosts.length,
        user._count.feedPosts,
        page,
        limit,
      ),
    };
  }

  async getCommentById(id: string) {
    return this.prismaService.feedComment.findUnique({
      where: { id },
    });
  }

  async getCommentsByPostId(postId: string, page: number, limit: number) {
    const post = await this.prismaService.feedPost.findUnique({
      where: { id: postId },
      include: {
        comments: {
          orderBy: { createdAt: 'desc' },
          include: {
            author: {
              select: {
                id: true,
                name: true,
                basicDetails: true,
                materialPoints: true,
              },
            },
          },
          skip: (page - 1) * limit,
          take: limit,
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
    });
    if (!post) throw new NotFoundException('Post not found');

    return {
      comments: post.comments,
      meta: this.getPagination(
        post.comments.length,
        post._count.comments,
        page,
        limit,
      ),
    };
  }

  async createPost(dto: PostDto, admin?: boolean) {
    const post = await this.prismaService.feedPost.create({
      data: {
        ...dto,
        userId: admin ? undefined : dto.authorId,
        authorId: dto.authorId,
        state: admin ? FeedPostState.APPROVED : FeedPostState.SUBMITTED,
        postedByAdmin: admin,
      },
    });

    return post;
  }

  async createComment(dto: CommentDto) {
    const post = await this.prismaService.feedPost.findUnique({
      where: { id: dto.postId },
    });
    if (!post) throw new NotFoundException('Post not found');

    return this.prismaService.feedComment.create({
      data: dto,
    });
  }

  async editPost(dto: EditPostDto) {
    const post = await this.prismaService.feedPost.findUnique({
      where: { id: dto.postId },
    });
    if (!post) throw new NotFoundException('Post not found');

    if (post.authorId !== dto.authorId) {
      if (
        !post.postedByAdmin ||
        !(await this.adminsService.getAdminById(dto.authorId))
      ) {
        throw new NotFoundException(
          'You do not have permission to edit this post',
        );
      }
    }

    if (post.content === dto.content) return post;

    return this.prismaService.feedPost.update({
      where: { id: dto.postId },
      data: { content: dto.content },
    });
  }

  async editComment(dto: EditCommentDto) {
    const comment = await this.prismaService.feedComment.findUnique({
      where: { id: dto.commentId },
    });
    if (!comment) throw new NotFoundException('Post not found');

    if (comment.authorId !== dto.authorId)
      throw new NotFoundException(
        'You do not have permission to edit this post',
      );

    if (comment.content === dto.content) return comment;

    return this.prismaService.feedComment.update({
      where: { id: dto.commentId },
      data: { content: dto.content },
    });
  }

  async deletePost(id: string, userId: string) {
    const post = await this.prismaService.feedPost.findUnique({
      where: { id },
    });
    if (!post) throw new NotFoundException('Post not found');

    if (post.authorId !== userId) {
      if (!(await this.adminsService.getAdminById(userId))) {
        throw new NotFoundException(
          'You do not have permission to delete this post',
        );
      }
    }

    await this.prismaService.feedPost.delete({ where: { id } });
  }

  async deleteComment(id: string, userId: string) {
    const comment = await this.prismaService.feedComment.findUnique({
      where: { id },
    });
    if (!comment) throw new NotFoundException('Comment not found');

    if (comment.authorId !== userId) {
      if (!(await this.adminsService.getAdminById(userId))) {
        throw new NotFoundException(
          'You do not have permission to delete this comment',
        );
      }
    }

    await this.prismaService.feedComment.delete({ where: { id } });
  }

  async reviewPost(id: string, adminId: string) {
    let post = await this.prismaService.feedPost.findUnique({
      where: { id },
    });
    if (!post) throw new NotFoundException('Post not found');

    if (post.state === FeedPostState.UNDER_REVIEW)
      throw new BadRequestException('Post already under review');
    if (post.state !== FeedPostState.SUBMITTED)
      throw new BadRequestException(
        `Cannot review post in ${post.state.toLowerCase()} state`,
      );

    post = await this.prismaService.feedPost.update({
      where: { id },
      data: {
        state: FeedPostState.UNDER_REVIEW,
        reviewerId: adminId,
      },
    });

    await this.notificationsService.sendNotification({
      title: 'Post under review',
      body: `Your post is under review.`,
      type: NotificationType.POST_UNDER_REVIEW,
      data: { post },
      recipientId: post.authorId,
    });

    return post;
  }

  async approvePost(id: string, adminId: string) {
    const post = await this.prismaService.feedPost.findUnique({
      where: { id },
      include: { reviewer: true },
    });
    if (!post) throw new NotFoundException('Post not found');

    if (
      post.state === FeedPostState.APPROVED ||
      post.state === FeedPostState.REJECTED
    )
      throw new BadRequestException(`Post already ${post.state.toLowerCase()}`);

    if (post.reviewerId && post.reviewerId !== adminId)
      throw new BadRequestException(
        `Post is under review by ${post.reviewer.name}`,
      );

    const updatedPost = await this.prismaService.feedPost.update({
      where: { id },
      data: {
        state: FeedPostState.APPROVED,
        reviewerId: adminId,
      },
    });
    await this.notificationsService.sendNotification({
      title: 'Post approved',
      body: `Your post has been approved!.`,
      type: NotificationType.POST_APPROVED,
      data: { post },
      recipientId: post.authorId,
    });

    return updatedPost;
  }

  async rejectPost(id: string, adminId: string) {
    const post = await this.prismaService.feedPost.findUnique({
      where: { id },
      include: { reviewer: true },
    });
    if (!post) throw new NotFoundException('Post not found');

    if (
      post.state === FeedPostState.APPROVED ||
      post.state === FeedPostState.REJECTED
    )
      throw new BadRequestException(`Post already ${post.state.toLowerCase()}`);

    if (post.reviewerId && post.reviewerId !== adminId)
      throw new BadRequestException(
        `Post is under review by ${post.reviewer.name}`,
      );

    const updatedPost = await this.prismaService.feedPost.update({
      where: { id },
      data: {
        state: FeedPostState.REJECTED,
        reviewerId: adminId,
      },
    });
    await this.notificationsService.sendNotification({
      title: 'Post rejected',
      body: `Your post was rejected by moderation for not conforming to our guidelines.`,
      type: NotificationType.POST_REJECTED,
      data: { post },
      recipientId: post.authorId,
    });

    return updatedPost;
  }
}
