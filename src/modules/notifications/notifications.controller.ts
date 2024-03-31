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
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { isURL } from 'class-validator';
import { Request } from 'express';
import { NotAccessRestricted } from '../auth/auth.decorator';
import { AuthGuard } from '../auth/auth.guard';
import {
  BadRequestErrorResponseEntity,
  InternalServerErrorResponseEntity,
  NotFoundResponseEntity,
} from '../core/core.entity';
import { NotificationEntity } from './notifications.entity';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@ApiTags('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "Get user's in-app notifications" })
  @ApiOkResponse({
    type: [NotificationEntity],
    description: 'Notifications retrieved successfully',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  getNotifications(@Req() req: Request) {
    return this.notificationsService.getNotifications(req.user.id);
  }

  @Get(':id')
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOkResponse({
    type: NotificationEntity,
    description: 'Notification retrieved successfully',
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: "Notification doesn't exist",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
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
  @ApiOperation({ summary: 'Subscribe to notifications' })
  @ApiCreatedResponse({
    schema: {
      example: {
        message: 'Subscribed to notifications successfully',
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
  @ApiOperation({ summary: 'Unsubscribe from notifications' })
  @ApiOkResponse({
    schema: {
      example: {
        message: 'Unsubscribed from notifications successfully',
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
  async unsubscribeFromNotifications(@Req() req: Request) {
    return this.notificationsService.unsubscribeFromNotifications(req.user.id);
  }

  @Patch('/id/:id')
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'View notification' })
  @ApiOkResponse({
    type: NotificationEntity,
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: "Notification doesn't exist",
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  viewNotification(@Req() req: Request, @Param('id') id: string) {
    return this.notificationsService.viewNotification(req.user.id, id);
  }
}
