import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { GestureType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SendGestureDto } from './gestures.dto';

@Injectable()
export class GesturesService {
  constructor(private readonly prismaService: PrismaService) {}

  async getReceivedGestures(userId: string) {
    return this.prismaService.gesture.findMany({
      where: {
        recipientId: userId,
      },
    });
  }

  async getSentGestures(userId: string) {
    return this.prismaService.gesture.findMany({
      where: {
        senderId: userId,
      },
    });
  }

  async getGestureById(id: string) {
    const gesture = await this.prismaService.gesture.findUnique({
      where: {
        id,
      },
    });
    if (!gesture) throw new NotFoundException('Gesture not found');
    return gesture;
  }

  async sendGesture(userId: string, dto: SendGestureDto) {
    const [recipientCount, senderCount] = await Promise.all([
      this.prismaService.user.count({
        where: {
          id: dto.recipientId,
        },
      }),
      this.prismaService.user.count({
        where: {
          id: userId,
        },
      }),
    ]);

    if (recipientCount === 0)
      throw new NotFoundException('Recipient not found');
    if (senderCount === 0) throw new NotFoundException('Sender not found');

    let userGestureOverview = await this.prismaService.userGesture.findUnique({
      where: { userId },
    });
    if (!userGestureOverview) {
      userGestureOverview = await this.prismaService.userGesture.create({
        data: {
          userId,
          breakdown: {
            [GestureType.HEART]: 10,
            [GestureType.WAVE]: 5,
            [GestureType.ROSE]: 5,
          },
          total: 20,
        },
      });
    }

    if (userGestureOverview.total === 0)
      throw new BadRequestException('Insufficient gestures left');
    if (userGestureOverview.breakdown[dto.type] === 0)
      throw new BadRequestException(
        `Insufficient ${dto.type.toLowerCase()}s left`,
      );

    userGestureOverview.breakdown[dto.type] -= 1;

    await this.prismaService.$transaction([
      // Send the gesture
      this.prismaService.gesture.create({
        data: {
          recipientId: dto.recipientId,
          senderId: userId,
          type: dto.type,
        },
      }),
      // Update user gesture count
      this.prismaService.userGesture.update({
        where: { userId },
        data: {
          breakdown: userGestureOverview.breakdown,
          total: {
            decrement: 1,
          },
        },
      }),
    ]);

    return {
      message: `Successfully sent ${dto.type.toLowerCase()}`,
    };
  }
}
