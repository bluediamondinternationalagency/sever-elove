import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FeedsService {
  constructor(private readonly prismaService: PrismaService) {}

  getFeed(userId: string) {}

  getPostById(id: string) {}
  getPostsByUserId(userId: string) {}

  getCommentById(id: string) {}
  getCommentsByPostId(postId: string) {}

  createPost(userId: string, dto: any) {}
  createComment(userId: string, dto: any) {}

  editPost(id: string, dto: any) {}
  editComment(id: string, dto: any) {}

  deletePost(id: string) {}
  deleteComment(id: string) {}
}
