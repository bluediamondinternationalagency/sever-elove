import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SendNotificationDto } from './notifications.dto';

@Injectable()
export class NotificationsService {
  constructor(private readonly prismaService: PrismaService) {}

  getNotifications(userId: string) {
    return this.prismaService.notification.findMany({
      where: {
        recipientId: userId,
      },
    });
  }

  sendNotification(data: SendNotificationDto) {
    return this.prismaService.notification.create({
      data,
    });
  }

  sendNotifications(data: SendNotificationDto[]) {
    return this.prismaService.notification.createMany({
      data,
    });
  }
}
