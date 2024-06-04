import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import { PurchaseRosesDto as PurchaseRosePackDto } from './store.dto';
import { StoreService } from './store.service';

@Controller('store')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @UseGuards(AuthGuard)
  @Get('/available/rose-packs')
  getRosePacks() {
    return this.storeService.getRosePacks();
  }

  @UseGuards(AuthGuard)
  @Post('/purchase/rose-pack')
  purchaseRoses(@Body() dto: PurchaseRosePackDto, @Req() req: Request) {
    return this.storeService.purchaseRoses({ ...dto, userId: req.user.id });
  }
}
