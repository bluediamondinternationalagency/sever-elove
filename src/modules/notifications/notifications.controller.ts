import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { NotAccessRestricted } from '../auth/auth.decorator';
import { AuthGuard } from '../auth/auth.guard';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@ApiTags('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "Get user's in-app notifications" })
  getNotifications(@Req() req: Request) {
    return this.notificationsService.getNotifications(req.user.id);
  }

  @Get(':id')
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get notification by id' })
  async getNotificationById(@Req() req: Request, @Param('id') id: string) {
    const notification = await this.notificationsService.getNotificationById(
      req.user.id,
      id,
    );
    if (!notification) throw new NotFoundException('Notification not found');
    return notification;
  }

  @Patch(':id')
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'View notification' })
  viewNotification(@Req() req: Request, @Param('id') id: string) {
    return this.notificationsService.viewNotification(req.user.id, id);
  }
}
