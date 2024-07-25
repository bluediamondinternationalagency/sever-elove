import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { AccessRestrictionGuard, AuthGuard } from '../auth/guards/auth.guard';
import { PurchaseRosesDto as PurchaseRosePackDto } from './store.dto';
import { StoreService } from './store.service';

@ApiTags('store')
@UseGuards(AuthGuard, AccessRestrictionGuard)
@Controller('store')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @ApiOperation({
    summary: 'Get available rose packs',
  })
  @ApiOkResponse({
    schema: {
      example: {
        packs: [
          {
            numOfRoses: 1,
            price: 10000,
          },
          {
            numOfRoses: 5,
            price: 50000,
          },
          {
            numOfRoses: 10,
            price: 100000,
          },
        ],
      },
    },
    description: 'List of available rose packs',
  })
  @UseGuards(AuthGuard)
  @Get('/available/rose-packs')
  getRosePacks() {
    return this.storeService.getRosePacks();
  }

  @ApiOperation({
    summary: 'Purchase a pack of roses',
  })
  @ApiOkResponse({
    schema: {
      example: {
        message: 'Pack of 1 rose purchased successfully',
      },
    },
    description: 'Purchase of roses was successful',
  })
  @ApiBadRequestResponse({
    schema: {
      example: {
        message: 'Transaction already claimed',
        error: 'Bad Request',
        statusCode: 400,
      },
      examples: [
        {
          message: 'Transaction already claimed',
          error: 'Bad Request',
          statusCode: 400,
        },
        {
          message: 'Invalid amount for specified pack',
          error: 'Bad Request',
          statusCode: 400,
        },
        {
          message: 'Invalid currency',
          error: 'Bad Request',
          statusCode: 400,
        },
        {
          message: 'Transaction was not successful',
          error: 'Bad Request',
          statusCode: 400,
        },
      ],
    },
    description: 'Purchase of roses failed',
  })
  @ApiInternalServerErrorResponse({
    schema: {
      example: {
        message:
          'Unable to purchase roses at this time. Please try again later.',
        error: 'Internal Server Error',
        statusCode: 500,
      },
    },
    description: 'Something went wrong while processing this request.',
  })
  @UseGuards(AuthGuard)
  @Post('/purchase/rose-pack')
  purchaseRoses(@Body() dto: PurchaseRosePackDto, @Req() req: Request) {
    return this.storeService.purchaseRoses({ ...dto, userId: req.user.id });
  }
}
