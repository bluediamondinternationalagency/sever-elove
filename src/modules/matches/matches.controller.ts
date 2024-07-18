import { Controller, Get, Param, Patch, Req, UseGuards } from '@nestjs/common';
import {
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { AccessRestrictionGuard, AuthGuard } from '../auth/guards/auth.guard';
import { InternalServerErrorResponseEntity } from '../core/core.entity';
import { MatchEntity } from './matches.entity';
import { MatchesService } from './matches.service';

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

  @Patch('dissolve/:id')
  @UseGuards(AuthGuard, AccessRestrictionGuard)
  @ApiOperation({
    summary: 'Dissolve match request',
    parameters: [
      {
        name: 'id',
        in: 'path',
        required: true,
        description: 'ID of the user you want to dissolve the match with',
      },
    ],
  })
  @ApiOkResponse({
    type: [MatchEntity],
    description: 'Successfully dissolved match request',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async dissolveMatch(@Req() req: Request, @Param('id') matchId: string) {
    return this.matchesService.dissolveMatch({
      userId: req.user.id,
      matchId,
    });
  }

  @Patch('requests/reject/:senderId')
  @UseGuards(AuthGuard, AccessRestrictionGuard)
  @ApiOperation({
    summary: 'Reject match request',
  })
  @ApiOkResponse({
    schema: {
      example: {
        message: 'Successfully rejected match request',
      },
    },
    description: 'Successfully rejected match request',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async rejectMatchRequest(
    @Req() req: Request,
    @Param('senderId') senderId: string,
  ) {
    return this.matchesService.rejectMatchRequest({
      recipientId: req.user.id,
      senderId,
    });
  }
}
