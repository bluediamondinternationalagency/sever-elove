import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RecommendationsService {
  constructor(private readonly prismaService: PrismaService) {}

  async getRecommendations(userId: string, page = 1, limit = 10) {
    const [count, recommendations] = await this.prismaService.$transaction([
      this.prismaService.user.count({
        /* same where clause as findMany */
      }),
      this.prismaService.user.findMany({
        // TODO: Take current logged in user's profile details into consideration in the where clause
        skip: (page - 1) * limit,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          materialPoints: true,
          profile: true,
        },
      }),
    ]);

    const totalPages = Math.ceil(count / limit);

    return {
      page,
      limit,
      count: recommendations.length,
      totalPages,
      recommendations,
    };
  }
}
