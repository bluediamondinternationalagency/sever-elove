import { Injectable } from '@nestjs/common';
import { BaseService } from '../core/base.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RecommendationsService extends BaseService {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async getRecommendations(userId: string, page = 1, limit = 10) {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
    });

    const [recommendations, total] = await this.prismaService.$transaction([
      this.prismaService.user.findMany({
        // TODO: Use AI model to improve recommendations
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
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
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
