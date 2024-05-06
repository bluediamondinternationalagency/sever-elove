import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MatchesService } from '../matches/matches.service';
import {
  NotificationType,
  NotificationsService,
} from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { SendGestureDto } from './gestures.dto';

export enum GestureType {
  ROSE = 'rose',
  WAVE = 'wave',
  HEART = 'heart',
}

@Injectable()
export class GesturesService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly notificationsService: NotificationsService,
    private readonly matchesService: MatchesService,
    private readonly usersService: UsersService,
  ) {}

  async replenishUserGestures(userId: string) {
    const user = await this.usersService.getUser(userId);
    if (!user) throw new NotFoundException('User not found');

    if (user.gestureOverview.lastReplenishDate) {
      // check if user has already replenished gestures today
      const oneDayInMilliseconds = 24 * 60 * 60 * 1000; // one day in milliseconds
      const currentDateWithoutTime = new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        new Date().getDate(),
      );
      const lastReplenishDateWithoutTime = new Date(
        user.gestureOverview.lastReplenishDate.getFullYear(),
        user.gestureOverview.lastReplenishDate.getMonth(),
        user.gestureOverview.lastReplenishDate.getDate(),
      );

      const timeDiff =
        currentDateWithoutTime.getTime() -
        lastReplenishDateWithoutTime.getTime();

      if (timeDiff < oneDayInMilliseconds)
        throw new BadRequestException(
          'You can only replenish gestures once per day',
        );
    }

    return this.prismaService.userGesture.upsert({
      where: { userId },
      create: {
        userId,
        breakdown: {
          [GestureType.WAVE]: 15,
          [GestureType.HEART]: 5,
          [GestureType.ROSE]: 0,
        },
        lastReplenishDate: new Date(),
        total: 20,
      },
      update: {
        breakdown: {
          [GestureType.WAVE]:
            user.gestureOverview.breakdown[GestureType.WAVE] + 15,
          [GestureType.HEART]:
            user.gestureOverview.breakdown[GestureType.HEART] + 5,
          [GestureType.ROSE]: user.gestureOverview.breakdown[GestureType.ROSE],
        },
        lastReplenishDate: new Date(),
        total: {
          increment: 20,
        },
      },
    });
  }

  async sendGesture(userId: string, dto: SendGestureDto) {
    if (userId === dto.recipientId)
      throw new BadRequestException('Sending gesture to self is not allowed');

    // Check if recipient and sender exist
    const recipient = await this.usersService.getUser(dto.recipientId);
    if (!recipient) throw new NotFoundException('Recipient not found');

    const sender = await this.usersService.getUser(userId);
    if (!sender) throw new NotFoundException('Sender not found');

    // Fetch or create user gesture overview
    const userGestureOverview = await this.prismaService.userGesture.upsert({
      where: { userId },
      create: {
        userId,
        breakdown: {
          [GestureType.WAVE]: 15,
          [GestureType.HEART]: 5,
          [GestureType.ROSE]: 0,
        },
        lastReplenishDate: new Date(),
        total: 20,
      },
      update: {},
    });

    if (userGestureOverview.total === 0)
      throw new BadRequestException('Insufficient gestures left');
    if (userGestureOverview.breakdown[dto.type] === 0)
      throw new BadRequestException(
        `Insufficient ${dto.type.toLowerCase()}s left`,
      );

    // Update user gesture count
    userGestureOverview.breakdown[dto.type] -= 1;
    await this.prismaService.userGesture.update({
      where: { userId },
      data: {
        breakdown: userGestureOverview.breakdown,
        total: {
          decrement: 1,
        },
      },
    });

    switch (dto.type) {
      case GestureType.WAVE: {
        // Nothing for now
        break;
      }

      case GestureType.ROSE: {
        await this.handleSendRose(userId, dto.recipientId);
        break;
      }

      case GestureType.HEART: {
        await this.handleSendHeart(userId, dto.recipientId);
        break;
      }
    }

    await this.sendGestureNotifications(userId, dto.recipientId, dto.type);

    return {
      message: `Successfully sent ${dto.type.toLowerCase()}`,
    };
  }

  // TODO: Implement the purchase of roses
  async purchaseRose(userId: string) {
    console.log(userId);
  }

  private async handleSendHeart(senderId: string, recipientId: string) {
    // If both parties have matched previously, do nothing
    const match = await this.matchesService.getMatchByPair(
      senderId,
      recipientId,
    );

    if (!match || match.dissolved) {
      // If receiver had previously sent a match request, initiate a match. Else, send a match request to receiver.
      let matchRequest =
        await this.matchesService.getMatchRequestBySenderAndRecipient({
          senderId: recipientId,
          recipientId: senderId,
        });

      if (matchRequest)
        await this.matchesService.initiateMatch({
          initiatorId: recipientId,
          matchId: senderId,
        });
      else {
        // If user has sent match request already, do nothing
        matchRequest =
          await this.matchesService.getMatchRequestBySenderAndRecipient({
            senderId,
            recipientId,
          });

        if (!matchRequest)
          await this.matchesService.sendMatchRequest({ senderId, recipientId });
      }
    }
  }

  private async handleSendRose(senderId: string, recipientId: string) {
    // If both parties have matched previously, do nothing
    const match = await this.prismaService.match.findFirst({
      where: {
        OR: [
          {
            initiatorId: senderId,
            matchId: recipientId,
          },
          {
            initiatorId: recipientId,
            matchId: senderId,
          },
        ],
        dissolved: false,
      },
    });

    // Initiate a match
    if (!match)
      await this.matchesService.initiateMatch({
        initiatorId: senderId,
        matchId: recipientId,
      });
  }

  private async sendGestureNotifications(
    senderId: string,
    recipientId: string,
    gestureType: GestureType,
  ) {
    const sender = await this.usersService.getUser(senderId);
    const recipient = await this.usersService.getUser(recipientId);

    await Promise.all([
      this.notificationsService.sendNotification({
        title: `You've sent a ${gestureType}!`,
        body: `You've sent a ${gestureType} to ${recipient.name}`,
        recipientId: senderId,
        data: {
          type: gestureType,
          recipientId,
        },
        type: NotificationType.SENT_GESTURE,
      }),
      this.notificationsService.sendNotification({
        title: `You've received a ${gestureType}!!`,
        body: `${sender.name} just sent you a ${gestureType}`,
        recipientId,
        data: {
          type: gestureType,
          senderId,
        },
        type: NotificationType.RECEIVED_GESTURE,
      }),
    ]);
  }
}
