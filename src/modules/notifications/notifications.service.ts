import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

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

  sendNotification() {}

  sendNotifications() {}
}
