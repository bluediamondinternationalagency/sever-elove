import { InjectQueue } from '@nestjs/bull';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Queue } from 'bull';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import {
  BroadcastNotificationDto,
  SendNotificationDto,
} from './notifications.dto';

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
  BROADCAST = 'broadcast',
  SENT_CHALLENGE_PARTNERSHIP_REQUEST = 'sent_challenge_partnership_request',
  RECEIVED_CHALLENGE_PARTNERSHIP_REQUEST = 'received_challenge_partnership_request',
  REJECTED_CHALLENGE_PARTNERSHIP_REQUEST = 'rejected_challenge_partnership_request',
  CHALLENGE_PARTNERSHIP_REQUEST_ACCEPTED = 'challenge_partnership_request_accepted',
  CHALLENGE_WINNER = 'challenge_winner',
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

  async getNotificationById(userId: string, id: string) {
    return this.prismaService.notification.findUnique({
      where: {
        id,
        recipientId: userId,
      },
    });
  }

  async getFcmToken(userId: string) {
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

  async broadcastNotification(dto: BroadcastNotificationDto) {
    const notification = await this.prismaService.notification.findFirst({
      where: {
        type: NotificationType.BROADCAST,
        ...dto,
      },
    });
    if (notification)
      throw new BadRequestException(
        'Notification already broadcasted previously',
      );

    await this.notificationsQueue.add('broadcastNotification', { dto });

    return {
      message: 'Notification in broadcast queue',
    };
  }
}
