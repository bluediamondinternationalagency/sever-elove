import { Injectable } from '@nestjs/common';
import { Prisma, UserRecommendationFilter } from '@prisma/client';
import { endOfDay, startOfDay, subYears } from 'date-fns';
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

  async getRecommendations(userId: string, page: number, limit: number) {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
      include: {
        recommendationFilter: true,
        blockedUsers: true, // Include users this user has blocked
        blockedBy: true, // Include users who have blocked this user
      },
    });

    // Get matches for this user
    const matches = await this.matchesService.getAllMatches(userId);

    // Get match requests for this user
    const receivedMatchRequests =
      await this.matchesService.getReceivedMatchRequests(userId);
    const sentMmatchRequests =
      await this.matchesService.getSentMatchRequests(userId);

    // Get blocked user IDs (both ways)
    const blockedUserIds = [
      ...user.blockedUsers.map((b) => b.id),
      ...user.blockedBy.map((b) => b.id),
    ];

    // Loop through matches, received match requests and sent match requests and make an array of sender/recipient user ids
    const userIds = [
      ...matches.map((match) => match.matchId),
      ...receivedMatchRequests.map((request) => request.senderId),
      ...sentMmatchRequests.map((request) => request.recipientId),
    ];

    const excludedUserIds = [...userIds, ...blockedUserIds];

    const baseWhereClause: Prisma.UserWhereInput = {
      id: { notIn: excludedUserIds },
      gender: { not: user.gender },
      deleted: false,
      basicDetails: {
        is: { uploads: { isEmpty: false } },
      },
    };

    const filterWhereClause = this.buildFilterWhereClause(
      user.recommendationFilter,
    );

    const whereClause = { ...baseWhereClause, ...filterWhereClause };

    const [recommendations, total] = await this.prismaService.$transaction([
      this.prismaService.user.findMany({
        // TODO: Use AI model to improve recommendations
        where: whereClause,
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
        where: whereClause,
      }),
    ]);

    return {
      recommendations,
      meta: this.getPagination(recommendations.length, total, page, limit),
    };
  }

  /**
   * Builds a Prisma filter clause for the recommendation filter based on the provided UserRecommendationFilter.
   * @param filter - The UserRecommendationFilter object
   */
  private buildFilterWhereClause(filter?: UserRecommendationFilter): any {
    if (!filter) return {};

    const clause: any = {};

    // Add age filter
    if (filter.ageRange) {
      const [minAge, maxAge] = filter.ageRange.split('-').map(Number);
      const today = new Date();

      const maxDate = subYears(startOfDay(today), minAge);
      const minDate = subYears(endOfDay(today), maxAge);

      clause.basicDetails = {
        is: {
          uploads: { isEmpty: false },
          dob: {
            gte: minDate,
            lte: maxDate,
          },
        },
      };
    }

    // Add height filter
    if (filter.heightRange) {
      const [min, max] = filter.heightRange.split('-').map(Number);
      clause.advancedDetails = {
        ...clause.advancedDetails,
        height: { gte: min, lte: max },
      };
    }

    // Add weight filter
    if (filter.weightRange) {
      const [min, max] = filter.weightRange.split('-').map(Number);
      clause.advancedDetails = {
        ...clause.advancedDetails,
        weight: { gte: min, lte: max },
      };
    }

    // Add simple filters
    const simpleFilters: (keyof UserRecommendationFilter)[] = [
      'maritalStatus',
      'numChildren',
      'stateOfOrigin',
      'hairColor',
      'eyeColor',
      'genotype',
      'bodyType',
      'skinTone',
    ];

    simpleFilters.forEach((key) => {
      if (filter[key]) {
        clause.advancedDetails = {
          ...clause.advancedDetails,
          [key]: filter[key],
        };
      }
    });

    // Add personality traits filter
    if (filter.personalityTraits && filter.personalityTraits.length > 0) {
      clause.advancedDetails = {
        ...clause.advancedDetails,
        personalCharacteristics: { hasEvery: filter.personalityTraits },
      };
    }

    // Add languages spoken filter
    if (filter.mustSpeak) {
      clause.advancedDetails = {
        ...clause.advancedDetails,
        languagesSpoken: { hasEvery: [filter.mustSpeak] },
      };
    }

    return clause;
  }
}
