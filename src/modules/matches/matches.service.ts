import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  NotificationType,
  NotificationsService,
} from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MatchesService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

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
        dissolved: false,
      },
      include: {
        match: true,
        initiator: true,
      },
    });
  }

  async getMatchById(id: string) {
    return this.prismaService.match.findUnique({
      where: {
        id,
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
    if (match && !match.dissolved)
      throw new BadRequestException('This pair is already matched');

    // Ensure match request does not already exist
    if (
      await this.getMatchRequestBySenderAndRecipient({ senderId, recipientId })
    )
      throw new BadRequestException(
        'A match request already exists from this sender to this receiver',
      );

    // Send notifications to each party
    this.notificationsService.sendNotification({
      recipientId: senderId,
      type: NotificationType.SENT_MATCH_REQUEST,
      data: {
        recipientId: recipientId,
      },
    });
    this.notificationsService.sendNotification({
      recipientId: senderId,
      type: NotificationType.RECEIVED_MATCH_REQUEST,
      data: {
        recipientId: recipientId,
      },
    });

    return this.prismaService.matchRequest.create({
      data: {
        senderId,
        recipientId,
      },
    });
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
    let match = await this.getMatchByPair(initiatorId, matchId);
    if (match) {
      if (match.dissolved) await this.undissolveMatch(match.id);
      else throw new BadRequestException('This pair is already matched');
    } else {
      // Check if a match request exists for this pair
      const matchRequest = await this.getMatchRequestByPair(
        initiatorId,
        matchId,
      );

      if (matchRequest) {
        [, match] = await this.prismaService.$transaction([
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
      } else {
        match = await this.prismaService.match.create({
          data: {
            initiatorId,
            matchId,
          },
        });
      }
    }

    // Send notifications to each party
    this.notificationsService.sendNotification({
      recipientId: initiatorId,
      type: NotificationType.MATCH,
      data: {
        matchId,
      },
    });
    this.notificationsService.sendNotification({
      recipientId: matchId,
      type: NotificationType.MATCH,
      data: {
        matchId: initiatorId,
      },
    });

    return match;
  }

  async dissolveMatch(matchId: string) {
    const match = await this.getMatchById(matchId);
    if (!match) throw new NotFoundException('Match not found');
    if (match.dissolved)
      throw new BadRequestException('Match is already dissolved');

    return this.prismaService.match.update({
      where: { id: matchId },
      data: {
        dissolved: true,
      },
    });
  }

  async undissolveMatch(matchId: string) {
    const match = await this.getMatchById(matchId);
    if (!match) throw new NotFoundException('Match not found');
    if (!match.dissolved)
      throw new BadRequestException('Match is not dissolved');

    return this.prismaService.match.update({
      where: { id: matchId },
      data: {
        dissolved: false,
      },
    });
  }
}
