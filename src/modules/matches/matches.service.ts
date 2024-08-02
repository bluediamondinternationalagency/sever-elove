import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MatchInitiationMode } from '@prisma/client';
import {
  NotificationType,
  NotificationsService,
} from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class MatchesService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly usersService: UsersService,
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
        match: {
          select: {
            id: true,
            name: true,
            basicDetails: true,
            advancedDetails: true,
            materialPoints: true,
          },
        },
        initiator: {
          select: {
            id: true,
            name: true,
            basicDetails: true,
            advancedDetails: true,
            materialPoints: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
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
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSentMatchRequests(userId: string) {
    return this.prismaService.matchRequest.findMany({
      where: {
        senderId: userId,
      },
      include: {
        recipient: {
          select: {
            id: true,
            name: true,
            basicDetails: true,
            advancedDetails: true,
            materialPoints: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getReceivedMatchRequests(userId: string) {
    return this.prismaService.matchRequest.findMany({
      where: {
        recipientId: userId,
        rejected: false,
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            basicDetails: true,
            advancedDetails: true,
            materialPoints: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getMatchRequestBySenderAndRecipient({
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

  async getMatchRequestByPair(user1ID: string, user2ID: string) {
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
    if (await this.getMatchRequestByPair(senderId, recipientId))
      throw new BadRequestException(
        'A match request already exists for this pair',
      );

    const sender = await this.usersService.getUser(senderId);
    const recipient = await this.usersService.getUser(recipientId);

    // Create the match request
    const matchRequest = await this.prismaService.matchRequest.create({
      data: {
        senderId,
        recipientId,
      },
    });

    // Send notifications to each party
    this.notificationsService.sendNotification({
      title: `You have sent a match request to ${recipient.name}`,
      body: `You have sent a match request to ${recipient.name}`,
      recipientId: senderId,
      type: NotificationType.SENT_MATCH_REQUEST,
      data: {
        recipient,
      },
    });
    this.notificationsService.sendNotification({
      title: `${sender.name} sent you a match request`,
      body: `${sender.name} sent you a match request`,
      recipientId,
      type: NotificationType.RECEIVED_MATCH_REQUEST,
      data: {
        sender,
      },
    });

    return matchRequest;
  }

  async rejectMatchRequest({
    recipientId,
    senderId,
  }: {
    recipientId: string;
    senderId: string;
  }) {
    const matchRequest = await this.getMatchRequestBySenderAndRecipient({
      senderId,
      recipientId,
    });

    if (!matchRequest) throw new NotFoundException('Match request not found');
    if (matchRequest.recipientId !== recipientId)
      throw new BadRequestException(
        'You are not authorized to reject this request',
      );
    if (matchRequest.rejected)
      throw new BadRequestException('Request already rejected');

    const rejectedMatchRequest = await this.prismaService.matchRequest.update({
      where: {
        id: matchRequest.id,
      },
      data: {
        rejected: true,
      },
      include: {
        recipient: {
          select: {
            id: true,
            email: true,
            phoneNumber: true,
            name: true,
            gender: true,
            profileVisibility: true,
            plan: true,
            deleted: true,
            phoneNumberVerified: true,
            emailVerified: true,
            createdAt: true,
            updatedAt: true,
            basicDetails: true,
            advancedDetails: true,
            materialPoints: true,
            gestureOverview: true,
          },
        },
      },
    });

    await this.notificationsService.sendNotification({
      title: `Your match request was rejected`,
      body: `Your match request to ${rejectedMatchRequest.recipient.name} was rejected`,
      recipientId: matchRequest.senderId,
      type: NotificationType.REJECTED_MATCH_REQUEST,
      data: {
        user: rejectedMatchRequest.recipient,
      },
    });

    return {
      message: 'Successfully rejected match request',
    };
  }

  async undoMatchRequestRejection({
    senderId,
    recipientId,
  }: {
    senderId: string;
    recipientId: string;
  }) {
    const matchRequest = await this.getMatchRequestBySenderAndRecipient({
      senderId,
      recipientId,
    });
    if (!matchRequest)
      throw new BadRequestException(
        'No match request sent by sender to recipient',
      );
    if (!matchRequest.rejected)
      throw new BadRequestException('Match request not rejected');

    return this.prismaService.matchRequest.update({
      where: { id: matchRequest.id },
      data: { rejected: false },
    });
  }

  async initiateMatch({
    initiatorId,
    matchId,
    mode,
  }: {
    initiatorId: string;
    matchId: string;
    mode: MatchInitiationMode;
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
      title: 'You have a new match',
      body: '',
      recipientId: initiatorId,
      type: NotificationType.MATCH,
      data: {
        user: await this.usersService.getUser(matchId),
        mode,
      },
    });
    this.notificationsService.sendNotification({
      title: 'You have a new match',
      body: '',
      recipientId: matchId,
      type: NotificationType.MATCH,
      data: {
        user: await this.usersService.getUser(initiatorId),
        mode,
      },
    });

    return match;
  }

  async dissolveMatch({
    userId,
    matchId,
  }: {
    userId: string;
    matchId: string;
  }) {
    const match = await this.getMatchByPair(userId, matchId);
    if (!match)
      throw new NotFoundException("You're not matched with this user");

    if (match.dissolved)
      throw new BadRequestException('Match is already dissolved');

    return this.prismaService.match.update({
      where: { id: match.id },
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
