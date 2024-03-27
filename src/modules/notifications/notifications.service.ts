import { Injectable, NotFoundException } from '@nestjs/common';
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

  getNotificationById(userId: string, id: string) {
    return this.prismaService.notification.findUnique({
      where: {
        id,
        recipientId: userId,
      },
    });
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
