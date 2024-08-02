import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { MatchInitiationMode, Plan } from '@prisma/client';
import { CronJob } from 'cron';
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
  private readonly CLAIMABLE_GESTURES = {
    [GestureType.WAVE]: 15,
    [GestureType.HEART]: 10,
  };
  private readonly CLAIMABLE_GESTURES_REPLENISHMENT_INTERVAL =
    24 * 60 * 60 * 1000; // One day in milliseconds

  constructor(
    private readonly prismaService: PrismaService,
    private readonly notificationsService: NotificationsService,
    private readonly matchesService: MatchesService,
    private readonly usersService: UsersService,
    private readonly schedulerRegistry: SchedulerRegistry,
  ) {}

  async getClaimableGestures(userId: string) {
    return {
      claimableGestures: this.CLAIMABLE_GESTURES,
      lastReplenishDate: (
        await this.prismaService.userGesture.findUnique({
          where: { userId },
          select: { lastReplenishDate: true },
        })
      ).lastReplenishDate,
    };
  }

  async replenishUserFreeDailyGestures(userId: string) {
    const user = await this.usersService.getUser(userId);
    if (!user) throw new NotFoundException('User not found');

    if (user.gestureOverview.lastReplenishDate) {
      // check if user has already replenished gestures within the allowed interval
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

      if (timeDiff < this.CLAIMABLE_GESTURES_REPLENISHMENT_INTERVAL)
        throw new BadRequestException(
          'You can only replenish gestures once per day',
        );
    }

    if (user.plan === Plan.FREE) {
      // Schedule a cron job to reset user gestures by the end of the day
      const endOfDayDate = new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        new Date().getDate(),
        23,
        59,
        59,
      );

      const job = new CronJob(endOfDayDate, () => {
        this.resetUserGestures(userId);
        this.schedulerRegistry.deleteCronJob(`clearGestures_${userId}`);
      });

      this.schedulerRegistry.addCronJob(`clearGestures_${userId}`, job);
      job.start();
    }

    return this.prismaService.userGesture.update({
      where: { userId },
      data: {
        breakdown: {
          [GestureType.WAVE]:
            (user.gestureOverview.breakdown[GestureType.WAVE] ?? 0) +
            this.CLAIMABLE_GESTURES[GestureType.WAVE],
          [GestureType.HEART]:
            (user.gestureOverview.breakdown[GestureType.HEART] ?? 0) +
            this.CLAIMABLE_GESTURES[GestureType.HEART],
          [GestureType.ROSE]: user.gestureOverview.breakdown[GestureType.ROSE],
        },
        lastReplenishDate: new Date(),
        total: {
          increment: Object.values(this.CLAIMABLE_GESTURES).reduce(
            (a, b) => a + b,
          ),
        },
      },
    });
  }

  private async resetUserGestures(userId: string) {
    const userGesture = await this.prismaService.userGesture.findUnique({
      where: { userId },
      select: { breakdown: true },
    });
    if (!userGesture) return;

    await this.prismaService.userGesture.update({
      where: { userId },
      data: {
        breakdown: {
          [GestureType.WAVE]: 0,
          [GestureType.HEART]: 0,
          [GestureType.ROSE]: userGesture.breakdown[GestureType.ROSE],
        },
        total: userGesture.breakdown[GestureType.ROSE],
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
    const userGestureOverview = await this.prismaService.userGesture.findUnique(
      {
        where: { userId },
      },
    );

    if (userGestureOverview.total === 0)
      throw new BadRequestException('Insufficient gestures left');
    if (userGestureOverview.breakdown[dto.type] === 0)
      throw new BadRequestException(
        `Insufficient ${dto.type.toLowerCase()}s left`,
      );

    switch (dto.type) {
      case GestureType.WAVE: {
        await this.sendGestureNotifications(sender.id, {
          recipientId: recipient.id,
          type: GestureType.WAVE,
        });
        // Nothing else for now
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

    return {
      message: `Successfully sent ${dto.type.toLowerCase()}`,
    };
  }

  private async handleSendHeart(senderId: string, recipientId: string) {
    // If both parties have matched previously and the match was not dissolved, do nothing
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

      if (matchRequest) {
        if (matchRequest.rejected) {
          await this.matchesService.undoMatchRequestRejection({
            senderId: matchRequest.senderId,
            recipientId: matchRequest.recipientId,
          });

          const recipient = await this.usersService.getUser(recipientId);
          await this.notificationsService.sendNotification({
            recipientId: senderId,
            title: 'You have successfully unrejected this match request',
            body: `Match request from ${recipient.name} successfully unrejected`,
            data: {
              recipient,
            },
          });

          return;
        }

        await this.matchesService.initiateMatch({
          initiatorId: recipientId,
          matchId: senderId,
          mode: MatchInitiationMode.HEART,
        });
      } else {
        // If user has sent match request already, alert them
        matchRequest =
          await this.matchesService.getMatchRequestBySenderAndRecipient({
            senderId,
            recipientId,
          });

        if (matchRequest) {
          if (matchRequest.rejected)
            throw new BadRequestException(
              'This user already rejected your match request',
            );
          throw new BadRequestException(
            'A pending match request already exists from you to this user',
          );
        }

        await this.matchesService.sendMatchRequest({ senderId, recipientId });
        await this.sendGestureNotifications(senderId, {
          recipientId,
          type: GestureType.HEART,
        });
      }
    }
  }

  private async handleSendRose(senderId: string, recipientId: string) {
    // If both parties have matched previously, do nothing
    const match = await this.matchesService.getMatchByPair(
      senderId,
      recipientId,
    );

    // Initiate a match
    if (!match || match.dissolved)
      await this.matchesService.initiateMatch({
        initiatorId: senderId,
        matchId: recipientId,
        mode: MatchInitiationMode.ROSE,
      });
  }

  private async sendGestureNotifications(
    senderId: string,
    dto: SendGestureDto,
  ) {
    const sender = await this.usersService.getUser(senderId);
    const recipient = await this.usersService.getUser(dto.recipientId);

    await Promise.all([
      this.notificationsService.sendNotification({
        title: `You've sent a ${dto.type}!`,
        body: `You've sent a ${dto.type} to ${recipient.name}`,
        recipientId: senderId,
        data: {
          type: dto.type,
          recipient,

          // If gesture type is rose, include message
          ...(dto.type === GestureType.ROSE &&
            dto.message && {
              message: dto.message,
            }),
        },
        type: NotificationType.SENT_GESTURE,
      }),
      this.notificationsService.sendNotification({
        title: `You've received a ${dto.type}!!`,
        body: `${sender.name} just sent you a ${dto.type}`,
        recipientId: dto.recipientId,
        data: {
          type: dto.type,
          sender,

          // If gesture type is rose, include message
          ...(dto.type === GestureType.ROSE &&
            dto.message && {
              message: dto.message,
            }),
        },
        type: NotificationType.RECEIVED_GESTURE,
      }),
    ]);
  }

  async increaseUserRoses(userId: string, numRoses: number) {
    const user = await this.usersService.getUser(userId);
    if (!user) throw new NotFoundException('User not found');

    return this.prismaService.userGesture.update({
      where: { userId },
      data: {
        breakdown: {
          [GestureType.ROSE]:
            user.gestureOverview.breakdown[GestureType.ROSE] + numRoses,
        },
        total: {
          increment: numRoses,
        },
      },
    });
  }
}
