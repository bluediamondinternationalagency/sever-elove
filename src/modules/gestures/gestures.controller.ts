import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import {
  BadRequestErrorResponseEntity,
  InternalServerErrorResponseEntity,
} from '../core/core.entity';
import { SendGestureDto } from './gestures.dto';
import { GesturesService } from './gestures.service';

@Controller('gestures')
@ApiTags('gestures')
export class GesturesController {
  constructor(private readonly gesturesService: GesturesService) {}

  @Get('claimable')
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary:
      "Get claimable gestures (this only returns the number of claimable gestures per day for UI display, it does not replenish the user's gestures",
  })
  @ApiOkResponse({
    schema: {
      example: {
        claimableGestures: {
          rose: 15,
          wave: 10,
        },
        lastReplenishDate: new Date(),
      },
    },
  })
  getClaimableGestures(@Req() req: Request) {
    return this.gesturesService.getClaimableGestures(req.user!.id);
  }

  @Post()
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Send gesture',
  })
  @ApiCreatedResponse({
    schema: {
      example: {
        message: 'Successfully sent rose',
      },
    },
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  sendGesture(@Req() req: Request, @Body() dto: SendGestureDto) {
    return this.gesturesService.sendGesture(req.user.id, dto);
  }

  @Patch('replenish')
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Replenish user gestures',
  })
  @ApiOkResponse({
    schema: {
      example: {
        id: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
        userId: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
        breakdown: { wave: 10, heart: 4, rose: 1 },
        total: 15,
        lastReplenishDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    },
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  replenishUserGestures(@Req() req: Request) {
    return this.gesturesService.replenishUserFreeDailyGestures(req.user.id);
  }
}
