import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import { MatchesService } from './matches.service';

@ApiTags('matches')
@Controller('matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Get()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get all matches for currently logged in user' }) // TODO: Complete documentation
  async getAllMatches(@Req() req: Request) {
    return this.matchesService.getAllMatches(req.user.id);
  }

  @Get('requests/received')
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Get all received match requests for currently logged in user', // TODO: Complete documentation
  })
  async getReceivedMatchRequests(@Req() req: Request) {
    return this.matchesService.getReceivedMatchRequests(req.user.id);
  }

  @Get('requests/sent')
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Get all received sent requests for currently logged in user', // TODO: Complete documentation
  })
  async getSentMatchRequests(@Req() req: Request) {
    return this.matchesService.getSentMatchRequests(req.user.id);
  }
}
