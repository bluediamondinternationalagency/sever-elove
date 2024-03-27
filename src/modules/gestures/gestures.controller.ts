import { Body, Controller, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import { SendGestureDto } from './gestures.dto';
import { GesturesService } from './gestures.service';

@Controller('gestures')
@ApiTags('gestures')
export class GesturesController {
  constructor(private readonly gesturesService: GesturesService) {}

  @Post()
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Send gesture',
  }) // TODO: Complete documentation
  sendGesture(@Req() req: Request, @Body() dto: SendGestureDto) {
    return this.gesturesService.sendGesture(req.user.id, dto);
  }

  @Patch('replenish')
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Replenish user gestures',
  })
  replenishUserGestures(@Req() req: Request) {
    return this.gesturesService.replenishUserGestures(req.user.id);
  }
}
