import { Injectable } from '@nestjs/common';
import { BaseService } from '../core/base.service';
import { MatchesService } from '../matches/matches.service';
import {
  NotificationType,
  NotificationsService,
} from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RecommendationsService extends BaseService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly matchesService: MatchesService,
    private readonly notificationsService: NotificationsService,
  ) {
    super();
  }

  async getRecommendations(userId: string, page = 1, limit = 10) {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
    });

    await this.notificationsService.sendNotification({
      title: `Testing sent you a match request`,
      body: '',
      recipientId: userId,
      type: NotificationType.RECEIVED_MATCH_REQUEST,
      data: {
        recipientId: userId,
      },
    });

    // Get matches for this user
    const matches = await this.matchesService.getAllMatches(userId);

    const [recommendations, total] = await this.prismaService.$transaction([
      this.prismaService.user.findMany({
        // TODO: Use AI model to improve recommendations
        where: {
          id: {
            notIn: matches.map((match) =>
              match.matchId === userId ? match.initiatorId : match.matchId,
            ),
          },
          gender: {
            not: user.gender,
          },
          deleted: false,
          basicDetails: {
            is: {
              uploads: {
                isEmpty: false,
              },
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        select: {
          id: true,
          name: true,
          gender: true,
          basicDetails: true,
          advancedDetails: true,
          materialPoints: true,
        },
      }),
      this.prismaService.user.count({
        where: {
          gender: {
            not: user.gender,
          },
          deleted: false,
          basicDetails: {
            is: {
              uploads: {
                isEmpty: false,
              },
            },
          },
        },
      }),
    ]);

    return {
      recommendations,
      meta: this.getPagination(recommendations.length, total, page, limit),
    };
  }
}
