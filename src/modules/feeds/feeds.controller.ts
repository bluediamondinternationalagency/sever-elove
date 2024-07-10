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
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Request } from 'express';
import { AllowAllRoles, AllowedRoles } from '../auth/decorators/auth.decorator';
import { AuthGuard } from '../auth/guards/auth.guard';
import {
  BadRequestErrorResponseEntity,
  NotFoundResponseEntity,
} from '../core/core.entity';
import { CommentDto, EditCommentDto, EditPostDto, PostDto } from './feeds.dto';
import { FeedCommentEntity, FeedPostEntity } from './feeds.entity';
import { FeedsService } from './feeds.service';
import constants from 'src/utils/constants';

@ApiTags('feeds')
@Controller('feeds')
export class FeedsController {
  constructor(private readonly feedsService: FeedsService) {}

  @Get()
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get feed for user' })
  @ApiOkResponse({ type: [FeedPostEntity] })
  async getFeed(
    @Req() req: Request,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.feedsService.getFeed({
      userId: req.user.id,
      role: req.user.role,
      page: Number(page) || constants.DEFAULT_PAGINATION_PAGE,
      limit: Number(limit) || constants.DEFAULT_PAGINATION_LIMIT,
    });
  }

  @Get('posts/id/:id')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get post by id' })
  @ApiOkResponse({ type: FeedPostEntity })
  @ApiNotFoundResponse({ type: NotFoundResponseEntity })
  async getPostById(@Param('id') id: string) {
    const post = await this.feedsService.getPostById(id);
    if (!post) throw new NotFoundException('Post not found');

    return post;
  }

  @Get('posts/user/:id')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get posts by user id' })
  @ApiOkResponse({ type: [FeedPostEntity] })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'User not found',
  })
  async getPostsByUserId(
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.feedsService.getPostsByUserId(
      id,
      Number(page) || constants.DEFAULT_PAGINATION_PAGE,
      Number(limit) || constants.DEFAULT_PAGINATION_LIMIT,
    );
  }

  @Get('comments/id/:id')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get comment by id' })
  @ApiOkResponse({ type: FeedCommentEntity })
  @ApiNotFoundResponse({ type: NotFoundResponseEntity })
  async getCommentById(@Param('id') id: string) {
    const comment = await this.feedsService.getCommentById(id);
    if (!comment) throw new NotFoundException('Comment not found');

    return comment;
  }

  @Get('comments/post/:id')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get comments by post id' })
  @ApiOkResponse({ type: [FeedCommentEntity] })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'Post not found',
  })
  getCommentsByPostId(
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.feedsService.getCommentsByPostId(
      id,
      Number(page) || constants.DEFAULT_PAGINATION_PAGE,
      Number(limit) || constants.DEFAULT_PAGINATION_LIMIT,
    );
  }

  @Post('posts')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER, Role.ADMIN)
  @ApiOperation({ summary: 'Create post' })
  @ApiCreatedResponse({ type: FeedPostEntity })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid request body',
  })
  createPost(@Body() dto: PostDto, @Req() req: Request) {
    dto.authorId = req.user.id;

    return this.feedsService.createPost(dto, req.user.role === Role.ADMIN);
  }

  @Post('comments')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER)
  @ApiOperation({ summary: 'Create comment' })
  @ApiCreatedResponse({ type: FeedCommentEntity })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid request body',
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'Post not found',
  })
  createComment(@Body() dto: CommentDto, @Req() req: Request) {
    dto.authorId = req.user.id;

    return this.feedsService.createComment(dto);
  }

  @Patch('posts')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER, Role.ADMIN)
  @ApiOperation({ summary: 'Edit post' })
  @ApiOkResponse({ type: FeedPostEntity })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid request body',
  })
  editPost(@Body() dto: EditPostDto, @Req() req: Request) {
    dto.authorId = req.user.id;

    return this.feedsService.editPost(dto);
  }

  @Patch('comments')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER)
  @ApiOperation({ summary: 'Edit comment' })
  @ApiCreatedResponse({ type: FeedCommentEntity })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid request body',
  })
  editComment(@Body() dto: EditCommentDto, @Req() req: Request) {
    dto.authorId = req.user.id;

    return this.feedsService.editComment(dto);
  }

  @Delete('posts/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER, Role.MODERATOR, Role.ADMIN)
  @ApiOperation({ summary: 'Delete post' })
  @ApiNoContentResponse({
    description: 'Post deleted successfully',
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'Post not found',
  })
  deletePost(@Param('id') id: string, @Req() req: Request) {
    return this.feedsService.deletePost(id, req.user.id);
  }

  @Delete('comments/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER, Role.MODERATOR)
  @ApiOperation({ summary: 'Delete comment' })
  @ApiNoContentResponse({
    description: 'Comment deleted successfully',
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'Comment not found',
  })
  deleteComment(@Param('id') id: string, @Req() req: Request) {
    return this.feedsService.deleteComment(id, req.user.id);
  }

  @Patch('posts/review/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Review post' })
  @ApiOkResponse({ type: FeedPostEntity })
  reviewPost(@Param('id') id: string, @Req() req: Request) {
    return this.feedsService.reviewPost(id, req.user.id);
  }

  @Patch('posts/approve/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Approve post' })
  @ApiOkResponse({ type: FeedPostEntity })
  approvePost(@Param('id') id: string, @Req() req: Request) {
    return this.feedsService.approvePost(id, req.user.id);
  }

  @Patch('posts/reject/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Reject post' })
  @ApiOkResponse({ type: FeedPostEntity })
  rejectPost(@Param('id') id: string, @Req() req: Request) {
    return this.feedsService.rejectPost(id, req.user.id);
  }
}
