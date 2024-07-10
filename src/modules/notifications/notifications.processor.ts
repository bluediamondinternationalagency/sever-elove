import { Process, Processor } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CourierClient } from '@trycourier/courier';
import { Job } from 'bull';
import { BaseProcessor } from '../core/base.processor';
import { PrismaService } from '../prisma/prisma.service';
import { SendNotificationDto } from './notifications.dto';
import { NotificationsService } from './notifications.service';

@Injectable()
@Processor('notifications')
export class NotificationsProcessor extends BaseProcessor {
  private readonly courier: CourierClient;

  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly notificationsService: NotificationsService,
  ) {
    super();

    this.courier = new CourierClient({
      authorizationToken: this.configService.getOrThrow('COURIER_API_KEY'),
    });
  }

  @Process('sendNotification')
  async sendNotification(job: Job<{ dto: SendNotificationDto }>) {
    try {
      const { dto } = job.data;

      const notification = await this.prismaService.notification.create({
        data: dto,
      });

      const fcmToken = await this.notificationsService.getFcmToken(
        dto.recipientId,
      );

      if (fcmToken) {
        await this.courier.send({
          message: {
            to: {
              firebaseToken: fcmToken,
            },
            content: {
              title: dto.title,
              body: dto.body || '',
            },
            routing: {
              method: 'all',
              channels: ['firebase-fcm'],
            },
            providers: {
              'firebase-fcm': {
                override: {
                  body: {
                    data: {
                      extraData: JSON.stringify({
                        notificationId: notification.id,
                        ...dto,
                      }),
                    },
                  },
                },
              },
            },
          },
        });
      }
    } catch (err) {
      console.error('Error sending notification: ', err);
      throw err;
    }
  }
}
