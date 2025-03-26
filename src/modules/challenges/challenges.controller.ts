import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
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
  CreateDailyChallengeDto,
  CreateLeaderboardChallengeDto,
  EditDailyChallengeDto,
  EditLeaderboardChallengeDto,
  RespondToChallengePartnershipRequestDto,
  SendChallengePartnershipRequestDto,
  VoteForUserDto,
} from './challenges.dto';
import {
  ChallengeEntity,
  PaginatedLeaderboardEntity,
  UserChallengeEntity,
  UserChallengeEntityWithRank,
} from './challenges.entity';
import { ChallengesService, LeaderboardService } from './challenges.service';

@ApiTags('challenges')
@Controller('challenges')
export class ChallengesController {
  constructor(private readonly challengesService: ChallengesService) {}

  @Get('daily/actions')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get daily challenge actions' })
  @ApiOkResponse({
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          action: { type: 'string', example: 'POST feeds/posts' },
          summary: { type: 'string', example: 'Create a post' },
        },
      },
    },
  })
  async getDailyChallengeActions() {
    return this.challengesService.getDailyChallengeActions();
  }

  @Get('daily')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get all daily challenges' })
  @ApiOkResponse({
    description: 'Returns an array of all daily challenges, active or not',
    type: [ChallengeEntity],
  })
  async getAllDailyChallenges() {
    return this.challengesService.getAllDailyChallenges();
  }

  @Get('daily/active')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get active daily challenges' })
  @ApiOkResponse({
    description: 'Returns an array of all active daily challenges',
    type: [ChallengeEntity],
  })
  async getActiveDailyChallenges() {
    return this.challengesService.getActiveDailyChallenges();
  }

  @Get('leaderboard/active')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get active leaderboard challenges' })
  @ApiOkResponse({
    description: 'Returns an array of all active leaderboard challenges',
    type: [ChallengeEntity],
  })
  async getActiveLeaderboardChallenges() {
    return this.challengesService.getActiveLeaderboardChallenges();
  }

  @Get('daily/user')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER)
  @ApiOperation({ summary: 'Get user daily challenges' })
  @ApiOkResponse({
    description:
      'Returns an array of all daily challenges the user has participated in, active or not',
    type: [UserChallengeEntity],
  })
  async getUserDailyChallenges(@Req() req: Request) {
    return this.challengesService.getUserDailyChallenges(req.user.id);
  }

  @Get('id/:id')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get challenge by id' })
  @ApiOkResponse({ type: ChallengeEntity })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'No challenge exists with this id',
  })
  async getChallengeById(@Param('id') id: string) {
    return this.challengesService.getChallengeById(id);
  }

  @Post('daily')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Create daily challenge' })
  @ApiCreatedResponse({
    description: 'Created challenge',
    type: ChallengeEntity,
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid request body',
  })
  async createDailyChallenge(@Body() dto: CreateDailyChallengeDto) {
    return this.challengesService.createDailyChallenge(dto);
  }

  @Post('leaderboard')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Create leaderboard challenge' })
  @ApiCreatedResponse({
    description: 'Created challenge',
    type: ChallengeEntity,
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid request body',
  })
  async createLeaderboardChallenge(@Body() dto: CreateLeaderboardChallengeDto) {
    return this.challengesService.createLeaderboardChallenge(dto);
  }

  @Post('leaderboard/vote')
  @ApiOperation({ summary: 'Vote for a user' })
  @ApiOkResponse({
    description: 'Successfully voted for user',
    schema: {
      example: {
        message: 'Successfully voted for user',
      },
    },
  })
  async voteForUser(@Body() dto: VoteForUserDto) {
    return this.challengesService.voteForUser(dto);
  }

  @Post('daily/claim/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard, AccessRestrictionGuard)
  @ApiOperation({ summary: 'Claim daily challenge rewards' })
  @ApiOkResponse({
    description: 'Rewards claimed successfully',
    schema: {
      example: {
        message: 'Daily challenge rewards claimed successfully',
      },
    },
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'No challenge exists with this id',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid request body',
  })
  async claimDailyChallengeRewards(
    @Param('id') id: string,
    @Req() req: Request,
  ) {
    return this.challengesService.claimDailyChallengeRewards(req.user.id, id);
  }

  @Post('partnership/request')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER)
  @ApiOperation({ summary: 'Send challenge partnership request' })
  @ApiCreatedResponse({
    description: 'Partnership request sent successfully',
  })
  async sendChallengePartnershipRequest(
    @Body() dto: SendChallengePartnershipRequestDto,
    @Req() req: Request,
  ) {
    return this.challengesService.sendChallengePartnershipRequest(
      req.user.id,
      dto,
    );
  }

  @Post('partnership/respond')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER)
  @ApiOperation({ summary: 'Respond to challenge partnership request' })
  @ApiOkResponse({
    description: 'Successfully responded to partnership request',
  })
  async respondToChallengePartnershipRequest(
    @Body() dto: RespondToChallengePartnershipRequestDto,
    @Req() req: Request,
  ) {
    return this.challengesService.respondToChallengePartnershipRequest(
      req.user.id,
      dto,
    );
  }

  @Patch('daily')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Update daily challenge' })
  @ApiOkResponse({
    description: 'Challenge updated successfully',
    type: ChallengeEntity,
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'No challenge exists with this id',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid request body',
  })
  async updateDailyChallenge(@Body() dto: EditDailyChallengeDto) {
    return this.challengesService.updateDailyChallenge(dto);
  }

  @Patch('leaderboard')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Update leaderboard challenge' })
  @ApiOkResponse({
    description: 'Challenge updated successfully',
    type: ChallengeEntity,
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'No challenge exists with this id',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid request body',
  })
  async updateLeaderboardChallenge(@Body() dto: EditLeaderboardChallengeDto) {
    return this.challengesService.updateLeaderboardChallenge(dto);
  }

  @Patch('leaderboard')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Update daily challenge' })
  @ApiOkResponse({
    description: 'Challenge updated successfully',
    type: ChallengeEntity,
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'No challenge exists with this id',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid request body',
  })
  async updateChallenge(@Body() dto: EditDailyChallengeDto) {
    return this.challengesService.updateDailyChallenge(dto);
  }

  @Patch('deactivate/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Deactivate challenge' })
  @ApiOkResponse({
    description: 'Challenge deactivated successfully',
    type: ChallengeEntity,
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'No challenge exists with this id',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Challenge already deactivated',
  })
  async deactivateChallenge(@Param('id') id: string) {
    return this.challengesService.deactivateChallenge(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete challenge' })
  @ApiNoContentResponse({
    description: 'Challenge deleted successfully',
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'No challenge exists with this id',
  })
  async deleteChallenge(@Param('id') id: string) {
    return this.challengesService.deleteChallenge(id);
  }
}

@ApiTags('leaderboard')
@Controller('leaderboard')
export class LeaderboardController {
  constructor(private readonly leaderboardService: LeaderboardService) {}

  @Get('user/:challengeId')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "Get user's rank in a challenge" })
  @ApiOkResponse({
    description: "The user's votes and rank in the specified challenge",
    type: UserChallengeEntityWithRank,
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'Challenge not found',
  })
  async getUserRankInChallenge(
    @Param('challengeId') challengeId: string,
    @Req() req: Request,
  ) {
    return this.leaderboardService.getUserRankInChallenge(
      req.user.id,
      challengeId,
    );
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get leaderboard for a challenge' })
  @ApiOkResponse({
    type: PaginatedLeaderboardEntity,
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'Challenge not found',
  })
  async getChallengeLeaderboard(
    @Param('id') id: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.leaderboardService.getChallengeLeaderboard(
      id,
      Number(page) || constants.DEFAULT_PAGINATION_PAGE,
      Number(limit) || constants.DEFAULT_PAGINATION_LIMIT,
    );
  }
}
