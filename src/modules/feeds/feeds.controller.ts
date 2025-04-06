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
import constants from 'src/utils/constants';
import { AllowAllRoles, AllowedRoles } from '../auth/decorators/auth.decorator';
import { AccessRestrictionGuard, AuthGuard } from '../auth/guards/auth.guard';
import {
  BadRequestErrorResponseEntity,
  NotFoundResponseEntity,
} from '../core/core.entity';
import {
  AnswerDto,
  EditAnswerDto,
  EditQuestionDto,
  QuestionDto,
} from './feeds.dto';
import { AnswerEntity, QuestionEntity } from './feeds.entity';
import { FeedsService } from './feeds.service';

@ApiTags('feeds')
@Controller('feeds')
export class FeedsController {
  constructor(private readonly feedsService: FeedsService) {}

  @Get()
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get feed' })
  @ApiOkResponse({ type: [QuestionEntity] })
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

  @Get('questions/id/:id')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get question by id' })
  @ApiOkResponse({ type: QuestionEntity })
  @ApiNotFoundResponse({ type: NotFoundResponseEntity })
  async getQuestionById(@Param('id') id: string) {
    const question = await this.feedsService.getQuestionById(id);
    if (!question) throw new NotFoundException('Question not found');

    return question;
  }

  @Get('questions/user/:id')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get questions by user id' })
  @ApiOkResponse({ type: [QuestionEntity] })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'User not found',
  })
  async getQuestionsByUserId(
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.feedsService.getQuestionsByUserId(
      id,
      Number(page) || constants.DEFAULT_PAGINATION_PAGE,
      Number(limit) || constants.DEFAULT_PAGINATION_LIMIT,
    );
  }

  @Get('answers/id/:id')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get answer by id' })
  @ApiOkResponse({ type: AnswerEntity })
  @ApiNotFoundResponse({ type: NotFoundResponseEntity })
  async getAnswerById(@Param('id') id: string) {
    const answer = await this.feedsService.getAnswerById(id);
    if (!answer) throw new NotFoundException('Answer not found');

    return answer;
  }

  @Get('answers/question/:id')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get answers for a question' })
  @ApiOkResponse({ type: [AnswerEntity] })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'Question not found',
  })
  getAnswersByQuestionId(
    @Req() req: Request,
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.feedsService.getAnswersByQuestionId(
      req.user!.id,
      id,
      Number(page) || constants.DEFAULT_PAGINATION_PAGE,
      Number(limit) || constants.DEFAULT_PAGINATION_LIMIT,
    );
  }

  @Post('questions')
  @UseGuards(AuthGuard, AccessRestrictionGuard)
  @AllowedRoles(Role.USER, Role.ADMIN)
  @ApiOperation({ summary: 'Create question' })
  @ApiCreatedResponse({ type: QuestionEntity })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid request body',
  })
  createQuestion(@Body() dto: QuestionDto, @Req() req: Request) {
    dto.authorId = req.user.id;

    return this.feedsService.createQuestion(dto, req.user.role === Role.ADMIN);
  }

  @Post('answers')
  @UseGuards(AuthGuard, AccessRestrictionGuard)
  @AllowedRoles(Role.USER)
  @ApiOperation({ summary: 'Add answer to a question' })
  @ApiCreatedResponse({ type: QuestionEntity })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid request body',
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'Question not found',
  })
  createAnswer(@Body() dto: AnswerDto, @Req() req: Request) {
    dto.authorId = req.user.id;

    return this.feedsService.createAnswer(dto);
  }

  @Patch('questions')
  @UseGuards(AuthGuard, AccessRestrictionGuard)
  @AllowedRoles(Role.USER, Role.ADMIN)
  @ApiOperation({ summary: 'Edit question' })
  @ApiOkResponse({ type: QuestionEntity })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid request body',
  })
  editQuestion(@Body() dto: EditQuestionDto, @Req() req: Request) {
    dto.authorId = req.user.id;

    return this.feedsService.editQuestion(dto);
  }

  @Patch('answers')
  @UseGuards(AuthGuard, AccessRestrictionGuard)
  @AllowedRoles(Role.USER)
  @ApiOperation({ summary: 'Edit answer' })
  @ApiCreatedResponse({ type: QuestionEntity })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid request body',
  })
  editAnswer(@Body() dto: EditAnswerDto, @Req() req: Request) {
    dto.authorId = req.user.id;

    return this.feedsService.editAnswer(dto);
  }

  @Delete('questions/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard, AccessRestrictionGuard)
  @AllowedRoles(Role.USER, Role.MODERATOR, Role.ADMIN)
  @ApiOperation({ summary: 'Delete question' })
  @ApiNoContentResponse({
    description: 'Question deleted successfully',
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'Question not found',
  })
  deleteQuestion(@Param('id') id: string, @Req() req: Request) {
    return this.feedsService.deleteQuestion(id, req.user.id);
  }

  @Delete('answers/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard, AccessRestrictionGuard)
  @AllowedRoles(Role.USER, Role.MODERATOR)
  @ApiOperation({ summary: 'Delete answer' })
  @ApiNoContentResponse({
    description: 'Answer deleted successfully',
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'Answer not found',
  })
  deleteAnswer(@Param('id') id: string, @Req() req: Request) {
    return this.feedsService.deleteAnswer(id, req.user.id);
  }

  @Patch('questions/review/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Review question' })
  @ApiOkResponse({ type: QuestionEntity })
  reviewQuestion(@Param('id') id: string, @Req() req: Request) {
    return this.feedsService.reviewQuestion(id, req.user.id);
  }

  @Patch('questions/approve/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Approve question' })
  @ApiOkResponse({ type: QuestionEntity })
  approveQuestion(@Param('id') id: string, @Req() req: Request) {
    return this.feedsService.approveQuestion(id, req.user.id);
  }

  @Patch('questions/reject/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Reject question' })
  @ApiOkResponse({ type: QuestionEntity })
  rejectQuestion(@Param('id') id: string, @Req() req: Request) {
    return this.feedsService.rejectQuestion(id, req.user.id);
  }
}
