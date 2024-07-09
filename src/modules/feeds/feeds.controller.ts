import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Request } from 'express';
import { AllowedRoles } from '../auth/decorators/auth.decorator';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CommentDto, EditCommentDto, EditPostDto, PostDto } from './feeds.dto';
import { FeedsService } from './feeds.service';

// TODO: Complete documentation
@ApiTags('feeds')
@Controller('feeds')
export class FeedsController {
  constructor(private readonly feedsService: FeedsService) {}

  @Get()
  @UseGuards(AuthGuard)
  @AllowedRoles(...Object.values(Role))
  @ApiOperation({ summary: 'Get feed for user' })
  async getFeed(@Req() req: Request) {
    return this.feedsService.getFeed(req.user.id, req.user.role);
  }

  @Get('posts/id/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(...Object.values(Role))
  @ApiOperation({ summary: 'Get post by id' })
  async getPostById(@Param('id') id: string) {
    const post = await this.feedsService.getPostById(id);
    if (!post) throw new NotFoundException('Post not found');

    return post;
  }

  @Get('posts/user/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(...Object.values(Role))
  @ApiOperation({ summary: 'Get posts by user id' })
  async getPostsByUserId(@Param('id') id: string) {
    return this.feedsService.getPostsByUserId(id);
  }

  @Get('comments/id/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(...Object.values(Role))
  @ApiOperation({ summary: 'Get comment by id' })
  async getCommentById(@Param('id') id: string) {
    const comment = await this.feedsService.getCommentById(id);
    if (!comment) throw new NotFoundException('Comment not found');

    return comment;
  }

  @Get('comments/post/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(...Object.values(Role))
  @ApiOperation({ summary: 'Get comments by post id' })
  getCommentsByPostId(@Param('id') id: string) {
    return this.feedsService.getCommentsByPostId(id);
  }

  @Post('posts')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER, Role.ADMIN)
  @ApiOperation({ summary: 'Create post' })
  createPost(@Body() dto: PostDto, @Req() req: Request) {
    dto.authorId = req.user.id;

    return this.feedsService.createPost(dto, req.user.role === Role.ADMIN);
  }

  @Post('comments')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER)
  @ApiOperation({ summary: 'Create comment' })
  createComment(@Body() dto: CommentDto, @Req() req: Request) {
    dto.authorId = req.user.id;

    return this.feedsService.createComment(dto);
  }

  @Patch('posts')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER, Role.ADMIN)
  @ApiOperation({ summary: 'Edit post' })
  editPost(@Body() dto: EditPostDto, @Req() req: Request) {
    dto.authorId = req.user.id;

    return this.feedsService.editPost(dto);
  }

  @Patch('comments')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER)
  @ApiOperation({ summary: 'Edit comment' })
  editComment(@Body() dto: EditCommentDto, @Req() req: Request) {
    dto.authorId = req.user.id;

    return this.feedsService.editComment(dto);
  }

  @Delete('posts/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER, Role.MODERATOR, Role.ADMIN)
  @ApiOperation({ summary: 'Delete post' })
  deletePost(@Param('id') id: string, @Req() req: Request) {
    return this.feedsService.deletePost(id, req.user.id);
  }

  @Delete('comments/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER, Role.MODERATOR)
  @ApiOperation({ summary: 'Delete comment' })
  deleteComment(@Param('id') id: string, @Req() req: Request) {
    return this.feedsService.deleteComment(id, req.user.id);
  }

  @Patch('posts/review/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Review post' })
  reviewPost(@Param('id') id: string, @Req() req: Request) {
    return this.feedsService.reviewPost(id, req.user.id);
  }

  @Patch('posts/approve/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Approve post' })
  approvePost(@Param('id') id: string, @Req() req: Request) {
    return this.feedsService.approvePost(id, req.user.id);
  }

  @Patch('posts/reject/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Reject post' })
  rejectPost(@Param('id') id: string, @Req() req: Request) {
    return this.feedsService.rejectPost(id, req.user.id);
  }
}
