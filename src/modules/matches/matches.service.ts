import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MatchesService {
  constructor(private readonly prismaService: PrismaService) {}

  async getAllMatches(userId: string) {
    return this.prismaService.match.findMany({
      where: {
        OR: [
          {
            initiatorId: userId,
          },
          {
            matchId: userId,
          },
        ],
      },
    });
  }

  async getMatchByPair(user1ID: string, user2ID: string) {
    return await this.prismaService.match.findFirst({
      where: {
        OR: [
          {
            initiatorId: user1ID,
            matchId: user2ID,
          },
          {
            initiatorId: user2ID,
            matchId: user1ID,
          },
        ],
      },
    });
  }

  getSentMatchRequests(userId: string) {
    return this.prismaService.matchRequest.findMany({
      where: {
        senderId: userId,
      },
    });
  }

  getReceivedMatchRequests(userId: string) {
    return this.prismaService.matchRequest.findMany({
      where: {
        recipientId: userId,
      },
    });
  }

  getMatchRequestBySenderAndRecipient({
    senderId,
    recipientId,
  }: {
    senderId: string;
    recipientId: string;
  }) {
    return this.prismaService.matchRequest.findFirst({
      where: {
        senderId,
        recipientId,
      },
    });
  }

  getMatchRequestByPair(user1ID: string, user2ID: string) {
    return this.prismaService.matchRequest.findFirst({
      where: {
        OR: [
          {
            senderId: user1ID,
            recipientId: user2ID,
          },
          {
            senderId: user2ID,
            recipientId: user1ID,
          },
        ],
      },
    });
  }

  async sendMatchRequest({
    senderId,
    recipientId,
  }: {
    senderId: string;
    recipientId: string;
  }) {
    if (senderId === recipientId)
      throw new BadRequestException(
        'Sending match request to self is not allowed',
      );

    // Ensure a match does not already exist for this pair
    const match = await this.getMatchByPair(senderId, recipientId);
    if (match) throw new BadRequestException('This pair is already matched');

    // Ensure match request does not already exist
    if (
      await this.getMatchRequestBySenderAndRecipient({ senderId, recipientId })
    )
      throw new BadRequestException(
        'A match request already exists from this sender to this receiver',
      );

    return this.prismaService.matchRequest.create({
      data: {
        senderId,
        recipientId,
      },
    });

    // TODO: Send notifications to each party
  }

  async initiateMatch({
    initiatorId,
    matchId,
  }: {
    initiatorId: string;
    matchId: string;
  }) {
    if (matchId === initiatorId)
      throw new BadRequestException(
        'Initiating match with self is not allowed',
      );

    // Ensure a match does not already exist for this pair
    const match = await this.getMatchByPair(initiatorId, matchId);
    if (match) throw new BadRequestException('This pair is already matched');

    // Check if a match request exists for this pair
    const matchRequest = await this.getMatchRequestByPair(initiatorId, matchId);

    if (matchRequest) {
      const [, match] = await this.prismaService.$transaction([
        // Delete match request
        this.prismaService.matchRequest.delete({
          where: { id: matchRequest.id },
        }),
        // Initiate a match
        this.prismaService.match.create({
          data: {
            initiatorId,
            matchId,
          },
        }),
      ]);

      return match;
    } else {
      return this.prismaService.match.create({
        data: {
          initiatorId,
          matchId,
        },
      });
    }

    // TODO: Send notifications to each party
  }

  // TODO: Implement dissolving a match
  // async dissolveMatch(matchId: string) {}
}
