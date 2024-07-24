import {
  BadRequestException,
  Body,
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
import { Request } from 'express';
import { AllowedRoles } from '../auth/decorators/auth.decorator';
import { AuthGuard } from '../auth/guards/auth.guard';
import {
  BadRequestErrorResponseEntity,
  InternalServerErrorResponseEntity,
  NotFoundResponseEntity,
} from '../core/core.entity';
import { BroadcastNotificationDto } from './notifications.dto';
import { NotificationEntity } from './notifications.entity';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@ApiTags('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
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

  @Post('broadcast')
  @UseGuards(AuthGuard)
  @AllowedRoles('SUPERADMIN')
  @ApiOperation({ summary: 'Broadcast notification' })
  @ApiCreatedResponse({
    schema: {
      example: {
        message: 'Notification in broadcast queue',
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
  async broadcastNotification(@Body() dto: BroadcastNotificationDto) {
    return this.notificationsService.broadcastNotification(dto);
  }

  @Post('subscribe')
  @UseGuards(AuthGuard)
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
    @Query('fcmToken') fcmToken: string,
  ) {
    if (!fcmToken) throw new BadRequestException('Firebase token is required');

    return this.notificationsService.subscribeToNotifications(
      req.user.id,
      fcmToken,
    );
  }

  @Patch('unsubscribe')
  @UseGuards(AuthGuard)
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
