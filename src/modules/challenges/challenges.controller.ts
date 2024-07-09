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
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Request } from 'express';
import { AllowAllRoles, AllowedRoles } from '../auth/decorators/auth.decorator';
import { AuthGuard } from '../auth/guards/auth.guard';
import {
  CreateDailyChallengeDto,
  EditDailyChallengeDto,
} from './challenges.dto';
import { ChallengesService } from './challenges.service';

// TODO: Complete documentation
@ApiTags('challenges')
@Controller('challenges')
export class ChallengesController {
  constructor(private readonly challengesService: ChallengesService) {}

  @Get('daily/actions')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get daily challenge actions' })
  async getDailyChallengeActions() {
    return this.challengesService.getDailyChallengeActions();
  }

  @Get('daily')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get all daily challenges' })
  async getAllDailyChallenges() {
    return this.challengesService.getAllDailyChallenges();
  }

  @Get('daily/active')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get active daily challenges' })
  async getActiveDailyChallenges() {
    return this.challengesService.getActiveDailyChallenges();
  }

  @Get('daily/user')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.USER)
  @ApiOperation({ summary: 'Get user daily challenges' })
  async getUserDailyChallenges(@Req() req: Request) {
    return this.challengesService.getUserDailyChallenges(req.user.id);
  }

  @Get('id/:id')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get challenge by id' })
  async getChallengeById(@Param('id') id: string) {
    return this.challengesService.getChallengeById(id);
  }

  @Post('daily')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Create daily challenge' })
  async createDailyChallenge(@Body() dto: CreateDailyChallengeDto) {
    return this.challengesService.createDailyChallenge(dto);
  }

  @Post('daily/claim/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Claim daily challenge rewards' })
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
  async updateChallenge(@Body() dto: EditDailyChallengeDto) {
    return this.challengesService.updateChallenge(dto);
  }

  @Patch('deactivate/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Deactivate challenge' })
  async deactivateChallenge(@Param('id') id: string) {
    return this.challengesService.deactivateChallenge(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN)
  @ApiOperation({ summary: 'Delete challenge' })
  async deleteChallenge(@Param('id') id: string) {
    return this.challengesService.deleteChallenge(id);
  }
}
