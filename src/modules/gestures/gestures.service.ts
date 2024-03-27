import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import { MatchesService } from '../matches/matches.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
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
  ) {}

  async sendGesture(userId: string, dto: SendGestureDto) {
    if (userId === dto.recipientId)
      throw new BadRequestException('Sending gesture to self is not allowed');

    // Check if recipient and sender exist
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

    // Fetch or create user gesture overview
    const userGestureOverview = await this.prismaService.userGesture.upsert({
      where: { userId },
      create: {
        userId,
        breakdown: {
          [GestureType.WAVE]: 10,
          [GestureType.HEART]: 5,
          [GestureType.ROSE]: 5,
        },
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

    // TODO: Use events to delegate this elsewhere for efficiency
    await this.sendGestureNotifications(userId, dto.recipientId, dto.type);

    return {
      message: `Successfully sent ${dto.type.toLowerCase()}`,
    };
  }

  private async handleSendHeart(senderId: string, recipientId: string) {
    // If both parties have matched previously, do nothing
    const match = await this.matchesService.getMatchByPair(
      senderId,
      recipientId,
    );

    if (!match) {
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
    await Promise.all([
      this.notificationsService.sendNotification({
        recipientId: senderId,
        data: {
          type: gestureType,
          recipientId,
        },
        type: NotificationType.SENT_GESTURE,
      }),
      this.notificationsService.sendNotification({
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
