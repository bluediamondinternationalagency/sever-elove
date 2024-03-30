import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import {
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import { MatchesService } from './matches.service';
import { MatchEntity } from './matches.entity';
import { InternalServerErrorResponseEntity } from '../core/core.entity';

@ApiTags('matches')
@Controller('matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Get()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get all matches for currently logged in user' })
  @ApiOkResponse({
    type: [MatchEntity],
    description: 'Matches retrieved successfully',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async getAllMatches(@Req() req: Request) {
    return this.matchesService.getAllMatches(req.user.id);
  }

  @Get('requests/received')
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Get all received match requests for currently logged in user',
  })
  @ApiOkResponse({
    type: [MatchEntity],
    description: 'Matches retrieved successfully',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async getReceivedMatchRequests(@Req() req: Request) {
    return this.matchesService.getReceivedMatchRequests(req.user.id);
  }

  @Get('requests/sent')
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Get all received sent requests for currently logged in user',
  })
  @ApiOkResponse({
    type: [MatchEntity],
    description: 'Matches retrieved successfully',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async getSentMatchRequests(@Req() req: Request) {
    return this.matchesService.getSentMatchRequests(req.user.id);
  }
}
