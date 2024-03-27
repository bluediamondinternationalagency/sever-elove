import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { NotAccessRestricted } from '../auth/auth.decorator';
import { AuthGuard } from '../auth/auth.guard';
import {
  BadRequestErrorResponseEntity,
  InternalServerErrorResponseEntity,
} from '../core/core.entity';
import { UserEntity } from '../users/users.entity';
import { RecommendationsService } from './recommendations.service';

@Controller('recommendations')
@ApiTags('recommendations')
export class RecommendationsController {
  constructor(
    private readonly recommendationsService: RecommendationsService,
  ) {}

  @Get()
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Get recommendations',
    // parameters: [
    //   {
    //     name: 'page',
    //     in: 'query',
    //     required: false,
    //     schema: {
    //       type: 'number',
    //       default: 1,
    //     },
    //   },
    //   {
    //     name: 'limit',
    //     in: 'query',
    //     required: false,
    //     schema: {
    //       type: 'number',
    //       default: 10,
    //     },
    //   },
    // ],
  })
  @ApiOkResponse({
    description: 'An array of paginated recommendations',
    type: [UserEntity],
  })
  @ApiBadRequestResponse({
    description: 'Invalid page or limit',
    type: BadRequestErrorResponseEntity,
  })
  @ApiInternalServerErrorResponse({
    description: 'Internal server error',
    type: InternalServerErrorResponseEntity,
  })
  getRecommendations(
    @Req() req: Request,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.recommendationsService.getRecommendations(
      req.user.id,
      Number(page) || 1,
      Number(limit) || 10,
    );
  }
}
