import { InjectQueue } from '@nestjs/bull';
import { Injectable, NotFoundException } from '@nestjs/common';
import { Queue } from 'bull';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { SendNotificationDto } from './notifications.dto';

export enum NotificationType {
  SENT_GESTURE = 'sent_gesture',
  RECEIVED_GESTURE = 'received_gesture',
  SENT_MATCH_REQUEST = 'sent_match_request',
  RECEIVED_MATCH_REQUEST = 'received_match_request',
  REJECTED_MATCH_REQUEST = 'rejected_match_request',
  PURCHASED_ROSE = 'purchased_rose',
  MATCH = 'match',
  QUESTION_UNDER_REVIEW = 'question_in_review',
  QUESTION_APPROVED = 'question_approved',
  QUESTION_REJECTED = 'question_rejected',
}

@Injectable()
export class NotificationsService {
  private readonly redisKeyPrefix = 'SUBSCRIBED';

  constructor(
    private readonly prismaService: PrismaService,
    private readonly redisService: RedisService,
    @InjectQueue('notifications') readonly notificationsQueue: Queue,
  ) {}

  async getNotifications(userId: string) {
    return this.prismaService.notification.findMany({
      where: {
        recipientId: userId,
      },
      orderBy: {
        createdAt: 'desc',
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

  getFcmToken(userId: string) {
    return this.redisService.get(`${this.redisKeyPrefix}:${userId}`);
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
    await this.notificationsQueue.add('sendNotification', { dto });
  }
}
