import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import { SendGestureDto } from './gestures.dto';
import { GesturesService } from './gestures.service';

@Controller('gestures')
@ApiTags('gestures')
export class GesturesController {
  constructor(private readonly gesturesService: GesturesService) {}

  @Get('received')
  @UseGuards(AuthGuard)
  getReceivedGestures(@Req() req: Request) {
    return this.gesturesService.getReceivedGestures(req.user.id);
  }

  @Get('sent')
  @UseGuards(AuthGuard)
  getSentGestures(@Req() req: Request) {
    return this.gesturesService.getSentGestures(req.user.id);
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  getGestureById(@Param('id') id: string) {
    return this.gesturesService.getGestureById(id);
  }

  @Post()
  @UseGuards(AuthGuard)
  sendGesture(@Req() req: Request, @Body() dto: SendGestureDto) {
    return this.gesturesService.sendGesture(req.user.id, dto);
  }
}
