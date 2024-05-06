import { Process, Processor } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CourierClient } from '@trycourier/courier';
import { Job } from 'bull';
import { PrismaService } from '../prisma/prisma.service';
import { SendNotificationDto } from './notifications.dto';

@Injectable()
@Processor('notifications')
export class NotificationsProcessor {
  private readonly courier: CourierClient;

  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.courier = new CourierClient({
      authorizationToken: this.configService.getOrThrow('COURIER_API_KEY'),
    });
  }

  @Process('sendNotification')
  async sendNotification(
    job: Job<{ dto: SendNotificationDto; fcmToken: string }>,
  ) {
    const { dto, fcmToken } = job.data;

    const notification = await this.prismaService.notification.create({
      data: dto,
    });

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
  }
}
