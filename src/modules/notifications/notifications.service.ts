import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CourierClient } from '@trycourier/courier';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { SendNotificationDto } from './notifications.dto';

export enum NotificationType {
  SENT_GESTURE = 'sent_gesture',
  RECEIVED_GESTURE = 'received_gesture',
  SENT_MATCH_REQUEST = 'sent_match_request',
  RECEIVED_MATCH_REQUEST = 'received_match_request',
  REJECTED_MATCH_REQUEST = 'rejected_match_request',
  MATCH = 'match',
}

@Injectable()
export class NotificationsService {
  private readonly redisKeyPrefix = 'SUBSCRIBED';
  private readonly courier: CourierClient;

  constructor(
    private readonly prismaService: PrismaService,
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
  ) {
    this.courier = new CourierClient({
      authorizationToken: this.configService.getOrThrow('COURIER_API_KEY'),
    });
  }

  getNotifications(userId: string) {
    return this.prismaService.notification.findMany({
      where: {
        recipientId: userId,
      },
    });
  }

  getNotificationById(userId: string, id: string) {
    return this.prismaService.notification.findUnique({
      where: {
        id,
        recipientId: userId,
      },
    });
  }

  async subscribeToNotifications(userId: string, fcmToken: string) {
    await this.redisService.save(`${this.redisKeyPrefix}:${userId}`, fcmToken);

    return {
      message: 'Successfully subscribed to notifications',
    };
  }

  async unsubscribeFromNotifications(userId: string) {
    await this.redisService.delete(`${this.redisKeyPrefix}:${userId}`);

    return {
      message: 'Successfully unsubscribed from notifications',
    };
  }

  async viewNotification(userId: string, id: string) {
    const notification = await this.prismaService.notification.findUnique({
      where: {
        id,
        recipientId: userId,
      },
    });
    if (!notification) throw new NotFoundException('Notification not found');

    return this.prismaService.notification.update({
      where: {
        id,
        recipientId: userId,
      },
      data: {
        viewed: true,
      },
    });
  }

  async sendNotification(dto: SendNotificationDto) {
    // TODO: Use events to delegate sending of a notification for efficiency

    const notification = await this.prismaService.notification.create({
      data: dto,
    });

    const fcmToken = await this.redisService.get(
      `${this.redisKeyPrefix}:${dto.recipientId}`,
    );

    if (fcmToken) {
      this.courier.send({
        message: {
          to: {
            firebaseToken: fcmToken,
          },
          template: this.configService.getOrThrow('NOTIFICATION_TEMPLATE_ID'),
          data: {
            id: notification.id,
            title: dto.title,
            body: dto.body,
            type: dto.type,
            data: dto.data,
          },
        },
      });
    }

    return notification;
  }

  sendNotifications(data: SendNotificationDto[]) {
    return this.prismaService.notification.createMany({
      data,
    });
  }
}
