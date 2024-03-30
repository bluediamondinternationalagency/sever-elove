import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { isURL } from 'class-validator';
import { Request } from 'express';
import { NotAccessRestricted } from '../auth/auth.decorator';
import { AuthGuard } from '../auth/auth.guard';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@ApiTags('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  // TODO: Complete documentation and check if every other route has been properly documented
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

  @Post('subscribe')
  @UseGuards(AuthGuard)
  @NotAccessRestricted()
  async subscribeToNotifications(
    @Req() req: Request,
    @Query('endpoint') endpoint: string,
  ) {
    if (!endpoint)
      throw new BadRequestException('Endpoint to call is required');
    if (!isURL(endpoint)) throw new BadRequestException('Invalid endpoint');

    return this.notificationsService.subscribeToNotifications(
      req.user.id,
      endpoint,
    );
  }

  @Patch('unsubscribe')
  @UseGuards(AuthGuard)
  @NotAccessRestricted()
  async unsubscribeFromNotifications(@Req() req: Request) {
    return this.notificationsService.unsubscribeFromNotifications(req.user.id);
  }

  @Patch('/id/:id')
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'View notification' })
  viewNotification(@Req() req: Request, @Param('id') id: string) {
    return this.notificationsService.viewNotification(req.user.id, id);
  }
}
