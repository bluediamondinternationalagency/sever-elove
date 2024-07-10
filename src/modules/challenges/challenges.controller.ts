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
import {
  CreateDailyChallengeDto,
  EditDailyChallengeDto,
} from './challenges.dto';
import { ChallengeEntity, UserChallengeEntity } from './challenges.entity';
import { ChallengesService } from './challenges.service';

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

  @Post('daily/claim/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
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
  async updateChallenge(@Body() dto: EditDailyChallengeDto) {
    return this.challengesService.updateChallenge(dto);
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
