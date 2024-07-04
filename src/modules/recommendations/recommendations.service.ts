import { Injectable } from '@nestjs/common';
import { BaseService } from '../core/base.service';
import { MatchesService } from '../matches/matches.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RecommendationsService extends BaseService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly matchesService: MatchesService,
  ) {
    super();
  }

  async getRecommendations(userId: string, page = 1, limit = 10) {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
    });

    // Get matches for this user
    const matches = await this.matchesService.getAllMatches(userId);

    // Get match requests for this user
    const receivedMatchRequests =
      await this.matchesService.getReceivedMatchRequests(userId);
    const sentMmatchRequests =
      await this.matchesService.getSentMatchRequests(userId);

    // Loop through matches, received match requests and sent match requests and make an array of sender/recipient user ids
    const userIds = [
      ...matches.map((match) => match.matchId),
      ...receivedMatchRequests.map((request) => request.senderId),
      ...sentMmatchRequests.map((request) => request.recipientId),
    ];

    const [recommendations, total] = await this.prismaService.$transaction([
      this.prismaService.user.findMany({
        // TODO: Use AI model to improve recommendations
        where: {
          id: {
            notIn: userIds,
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
          id: {
            notIn: userIds,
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
      }),
    ]);

    return {
      recommendations,
      meta: this.getPagination(recommendations.length, total, page, limit),
    };
  }
}
