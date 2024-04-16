import { HttpService } from '@nestjs/axios';
import { Injectable, NotFoundException } from '@nestjs/common';
import { type AxiosError } from 'axios';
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

  constructor(
    private readonly prismaService: PrismaService,
    private readonly redisService: RedisService,
    private readonly httpService: HttpService,
  ) {}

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

  async subscribeToNotifications(userId: string, endpoint: string) {
    await this.redisService.save(`${this.redisKeyPrefix}:${userId}`, endpoint);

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

  async sendNotification(data: SendNotificationDto) {
    // TODO: Use events to delegate sending of a notification for efficiency

    const notification = await this.prismaService.notification.create({
      data,
    });

    // make the call to the recipient's id notification endpoint if it exists
    const endpoint = await this.redisService.get(
      `${this.redisKeyPrefix}:${data.recipientId}`,
    );
    if (endpoint) {
      this.httpService.axiosRef
        .post(endpoint as string, notification)
        .catch((error: AxiosError) => {
          console.error(
            'An error occurred while trying to call a notification endpoint',
            error,
          );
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
