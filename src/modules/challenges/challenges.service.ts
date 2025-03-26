import {
  BadRequestException,
  Injectable,
  NotFoundException,
  RequestMethod,
} from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants';
import { MetadataScanner, ModulesContainer, Reflector } from '@nestjs/core';
import { SchedulerRegistry } from '@nestjs/schedule';
import { Challenge, ChallengeType, Prisma, Role } from '@prisma/client';
import { CronJob } from 'cron';
import { BaseService } from '../core/base.service';
import { MatchesService } from '../matches/matches.service';
import { MaterialPointsService } from '../material_points/material_points.service';
import {
  NotificationsService,
  NotificationType,
} from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import {
  CreateDailyChallengeDto,
  CreateLeaderboardChallengeDto,
  EditDailyChallengeDto,
  EditLeaderboardChallengeDto,
  RespondToChallengePartnershipRequestDto,
  SendChallengePartnershipRequestDto,
  VoteForUserDto,
} from './challenges.dto';

type ChallengeActions = {
  action: string;
  summary?: string;
};

@Injectable()
export class ChallengesService {
  private readonly EXCLUDED_ROUTES = [
    'auth',
    'admins',
    'challenges',
    'admin',
    'notifications',
    'users',
    'recommendations',
  ];
  private readonly DEACTIVATE_LEADERBOARD_CHALLENGE_PREFIX =
    'DEACTIVATE_LEADERBOARD_CHALLENGE';
  private readonly DEACTIVATE_DAILY_CHALLENGE_PREFIX =
    'DEACTIVATE_DAILY_CHALLENGE';

  constructor(
    private readonly modulesContainer: ModulesContainer,
    private readonly reflector: Reflector,
    private readonly metadataScanner: MetadataScanner,
    private readonly prismaService: PrismaService,
    private readonly schedulerRegistry: SchedulerRegistry,
    private readonly materialPointsService: MaterialPointsService,
    private readonly usersService: UsersService,
    private readonly notificationsService: NotificationsService,
    private readonly matchesService: MatchesService,
  ) {}

  async getUserDailyChallenges(userId: string) {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
      include: {
        userChallengesAsContestant: {
          where: {
            challenge: {
              type: ChallengeType.DAILY_CHALLENGE,
            },
          },
          orderBy: {
            challenge: {
              createdAt: 'desc',
            },
          },
          include: {
            challenge: true,
          },
        },
      },
    });
    if (!user) throw new NotFoundException('User not found');

    return user.userChallengesAsContestant;
  }

  async getDailyChallengeActions(): Promise<ChallengeActions[]> {
    const modules = [...this.modulesContainer.values()];
    const actions: any[] = [];

    for (const module of modules) {
      const controllers = [...module.controllers.values()];

      for (const controller of controllers) {
        const controllerPath = this.reflector.get<string>(
          PATH_METADATA,
          controller.metatype,
        );

        if (this.EXCLUDED_ROUTES.includes(controllerPath)) {
          continue;
        }
        const methods = this.metadataScanner.getAllMethodNames(
          controller.metatype.prototype,
        );

        for (const method of methods) {
          const handler = controller.metatype.prototype[method];
          const allowedRoles = this.reflector.get<Role[]>(
            'allowedRoles',
            handler,
          );
          if (allowedRoles && !allowedRoles.includes(Role.USER)) continue;

          const methodType = this.reflector.get<RequestMethod>(
            METHOD_METADATA,
            handler,
          );

          if (
            methodType === RequestMethod.POST ||
            methodType === RequestMethod.PATCH
          ) {
            const routePath = this.reflector.get<string>(
              PATH_METADATA,
              handler,
            );
            const apiOperationTags =
              this.reflector.get<string[]>('swagger/apiOperation', handler) ||
              [];

            actions.push({
              action: `${RequestMethod[methodType]} ${controllerPath}${routePath.charAt(0) === '/' ? '' : '/'}${routePath === '/' ? '' : routePath}`,
              summary: apiOperationTags['summary'],
            });
          }
        }
      }
    }

    return actions;
  }

  async getAllDailyChallenges() {
    return this.prismaService.challenge.findMany({
      where: { type: ChallengeType.DAILY_CHALLENGE },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getActiveDailyChallenges() {
    return this.prismaService.challenge.findMany({
      where: {
        AND: [
          {
            active: true,
          },
          {
            endsBy: {
              gt: new Date(),
            },
          },
        ],
        type: ChallengeType.DAILY_CHALLENGE,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getActiveLeaderboardChallenges() {
    return this.prismaService.challenge.findMany({
      where: {
        AND: [
          {
            active: true,
          },
          {
            endsBy: {
              gt: new Date(),
            },
          },
        ],
        type: ChallengeType.LEADERBOARD_CHALLENGE,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getChallengeById(id: string) {
    return this.prismaService.challenge.findUnique({ where: { id } });
  }

  async createDailyChallenge(dto: CreateDailyChallengeDto) {
    const challengeActions = await this.getDailyChallengeActions();

    // Check if dto action route exists in challengeActions
    const challengeAction = challengeActions.find(
      (action) => action.action === dto.action,
    );
    if (!challengeAction) throw new BadRequestException('Invalid action');

    // Check if an active challenge for the same action already exists
    const activeChallenge = await this.prismaService.challenge.findFirst({
      where: {
        action: dto.action,
        type: ChallengeType.DAILY_CHALLENGE,
        AND: [
          {
            active: true,
          },
          {
            endsBy: {
              gt: new Date(),
            },
          },
        ],
      },
    });
    if (activeChallenge)
      throw new BadRequestException(
        'An active daily challenge currently exists for this action',
      );

    const materialPointCategory =
      await this.materialPointsService.getMaterialPointCategoryById(
        dto.materialPointCategoryId,
      );
    if (!materialPointCategory)
      throw new BadRequestException('Invalid material point category');

    const endOfDayDate = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      new Date().getDate(),
      23,
      59,
      59,
    );
    const challenge = await this.prismaService.challenge.create({
      data: {
        ...dto,
        reward: dto.reward.toString(),
        endsBy: endOfDayDate,
        type: ChallengeType.DAILY_CHALLENGE,
      },
    });

    // Schedule cron job to deactivate challenge by the end of the day
    const job = new CronJob(endOfDayDate, () => {
      this.deactivateChallenge(challenge.id);
      this.schedulerRegistry.deleteCronJob(
        `${this.DEACTIVATE_DAILY_CHALLENGE_PREFIX}_${challenge.id}`,
      );
    });

    this.schedulerRegistry.addCronJob(
      `${this.DEACTIVATE_DAILY_CHALLENGE_PREFIX}_${challenge.id}`,
      job,
    );
    job.start();

    return challenge;
  }

  async createLeaderboardChallenge(dto: CreateLeaderboardChallengeDto) {
    const activeChallenge = await this.prismaService.challenge.findFirst({
      where: {
        title: dto.title,
        type: ChallengeType.LEADERBOARD_CHALLENGE,
        AND: [
          {
            active: true,
          },
          {
            endsBy: {
              gt: new Date(),
            },
          },
        ],
      },
    });
    if (activeChallenge)
      throw new BadRequestException(
        'An active leaderboard challenge currently exists with this title',
      );

    const challenge = await this.prismaService.challenge.create({
      data: {
        ...dto,
        type: ChallengeType.LEADERBOARD_CHALLENGE,
      },
    });

    // Schedule cron job to deactivate challenge by the end date
    const job = new CronJob(dto.endsBy, () => {
      this.deactivateChallenge(challenge.id);

      // If duo challenge, handle completion
      if (challenge.isDuoChallenge) {
        this.handleChallengeCompletion(challenge);
      }

      this.schedulerRegistry.deleteCronJob(
        `${this.DEACTIVATE_LEADERBOARD_CHALLENGE_PREFIX}_${challenge.id}`,
      );
    });

    this.schedulerRegistry.addCronJob(
      `${this.DEACTIVATE_LEADERBOARD_CHALLENGE_PREFIX}_${challenge.id}`,
      job,
    );
    job.start();

    return challenge;
  }

  async voteForUser({ userId, challengeId }: VoteForUserDto) {
    const user = await this.usersService.getUser(userId);
    if (!user) throw new NotFoundException('User not found');

    const challenge = await this.prismaService.challenge.findUnique({
      where: { id: challengeId },
    });
    if (!challenge) throw new NotFoundException('Challenge not found');
    if (!challenge.active || challenge.endsBy < new Date())
      throw new BadRequestException('Challenge no longer active');

    await this.prismaService.userChallenge.upsert({
      where: {
        userId_challengeId: { userId, challengeId },
      },
      create: {
        userId,
        challengeId,
        votes: 1,
      },
      update: {
        votes: {
          increment: 0,
        },
      },
    });

    return {
      message: 'Successfully voted for user',
    };
  }

  async sendChallengePartnershipRequest(
    userId: string,
    dto: SendChallengePartnershipRequestDto,
  ) {
    const challenge = await this.prismaService.challenge.findUnique({
      where: { id: dto.challengeId },
    });
    if (!challenge) throw new NotFoundException('Challenge not found');
    if (!challenge.active || challenge.endsBy < new Date())
      throw new BadRequestException('Challenge no longer active');
    if (!challenge.isDuoChallenge)
      throw new BadRequestException('This is not a duo challenge');

    // Check if users are matched
    const match = await this.matchesService.getMatchByPair(
      userId,
      dto.partnerId,
    );
    if (!match || match.dissolved)
      throw new BadRequestException(
        'You must be matched with this user to send a partnership request',
      );

    // Check if user has required material points
    if (challenge.minMaterialPoints) {
      const userPoints =
        await this.materialPointsService.getUserMaterialPoints(userId);
      if (userPoints.total < challenge.minMaterialPoints)
        throw new BadRequestException(
          'You do not have enough material points to participate',
        );
    }

    // Check if user already has an active partnership for this challenge
    const existingPartnership =
      await this.prismaService.userChallenge.findFirst({
        where: {
          OR: [
            {
              userId,
              challengeId: dto.challengeId,
              pair: true,
            },
            {
              partnerId: userId,
              challengeId: dto.challengeId,
              pair: true,
            },
          ],
        },
      });
    if (existingPartnership)
      throw new BadRequestException(
        'You already have a partner for this challenge',
      );

    // Check if there's a pending request from partner
    const pendingRequest =
      await this.prismaService.challengePartnershipRequest.findFirst({
        where: {
          senderId: dto.partnerId,
          recipientId: userId,
          challengeId: dto.challengeId,
          rejected: false,
        },
      });
    if (pendingRequest)
      throw new BadRequestException(
        'This user has already sent you a partnership request',
      );

    // Create partnership request
    const request = await this.prismaService.challengePartnershipRequest.create(
      {
        data: {
          senderId: userId,
          recipientId: dto.partnerId,
          challengeId: dto.challengeId,
        },
        include: {
          sender: true,
          recipient: true,
        },
      },
    );

    // Send notifications
    await this.notificationsService.sendNotification({
      title: `You sent a challenge partnership request to ${request.recipient.name}`,
      body: `You sent a challenge partnership request to ${request.recipient.name} for ${challenge.title}`,
      recipientId: userId,
      type: NotificationType.SENT_CHALLENGE_PARTNERSHIP_REQUEST,
      data: {
        challenge,
        recipient: request.recipient,
      },
    });

    await this.notificationsService.sendNotification({
      title: `${request.sender.name} wants to partner with you`,
      body: `${request.sender.name} sent you a partnership request for ${challenge.title}`,
      recipientId: dto.partnerId,
      type: NotificationType.RECEIVED_CHALLENGE_PARTNERSHIP_REQUEST,
      data: {
        challenge,
        sender: request.sender,
      },
    });

    return request;
  }

  async respondToChallengePartnershipRequest(
    userId: string,
    dto: RespondToChallengePartnershipRequestDto,
  ) {
    const request =
      await this.prismaService.challengePartnershipRequest.findUnique({
        where: { id: dto.requestId },
        include: {
          challenge: true,
          sender: true,
          recipient: true,
        },
      });
    if (!request) throw new NotFoundException('Request not found');
    if (request.recipientId !== userId)
      throw new BadRequestException('You cannot respond to this request');
    if (request.rejected)
      throw new BadRequestException('Request already rejected');

    if (dto.accept) {
      // Create partnership
      await this.prismaService.userChallenge.create({
        data: {
          userId: request.senderId,
          partnerId: userId,
          challengeId: request.challengeId,
          pair: true,
        },
      });

      // Delete all pending requests from both users for this challenge
      await this.prismaService.challengePartnershipRequest.deleteMany({
        where: {
          challengeId: request.challengeId,
          OR: [{ senderId: request.senderId }, { senderId: userId }],
        },
      });

      // Send notifications
      await this.notificationsService.sendNotification({
        title: `${request.recipient.name} accepted your partnership request`,
        body: `${request.recipient.name} accepted your partnership request for ${request.challenge.title}`,
        recipientId: request.senderId,
        type: NotificationType.CHALLENGE_PARTNERSHIP_REQUEST_ACCEPTED,
        data: {
          challenge: request.challenge,
          partner: request.recipient,
        },
      });
    } else {
      // Mark request as rejected
      await this.prismaService.challengePartnershipRequest.update({
        where: { id: dto.requestId },
        data: { rejected: true },
      });

      // Send notification
      await this.notificationsService.sendNotification({
        title: `${request.recipient.name} rejected your partnership request`,
        body: `${request.recipient.name} rejected your partnership request for ${request.challenge.title}`,
        recipientId: request.senderId,
        type: NotificationType.REJECTED_CHALLENGE_PARTNERSHIP_REQUEST,
        data: {
          challenge: request.challenge,
          recipient: request.recipient,
        },
      });
    }

    return {
      message: `Successfully ${dto.accept ? 'accepted' : 'rejected'} partnership request`,
    };
  }

  async handleChallengeCompletion(challenge: Challenge) {
    const winners = await this.prismaService.userChallenge.findMany({
      where: { challengeId: challenge.id },
      orderBy: { votes: 'desc', createdAt: 'asc' },
      take: 3,
      include: {
        user: true,
        partner: true,
      },
    });

    // Notify winners
    for (const winner of winners) {
      const position = winners.indexOf(winner) + 1;
      const notification = {
        title: `Congratulations! You placed ${position}${position === 1 ? 'st' : position === 2 ? 'nd' : 'rd'} in ${challenge.title}`,
        body: `You ${winner.partner ? 'and your partner ' : ''}received ${challenge.reward}`,
        type: NotificationType.CHALLENGE_WINNER,
        data: {
          challenge,
          position,
          winner: true,
        },
      };

      await this.notificationsService.sendNotification({
        ...notification,
        recipientId: winner.userId,
      });

      if (winner.partner) {
        await this.notificationsService.sendNotification({
          ...notification,
          recipientId: winner.partnerId,
        });
      }
    }

    // Delete pending partnership requests
    await this.prismaService.challengePartnershipRequest.deleteMany({
      where: { challengeId: challenge.id },
    });
  }

  async updateUserDailyChallengeStats(userId: string, action: string) {
    const challengeActions = await this.getDailyChallengeActions();
    const challengeAction = challengeActions.find(
      (challenge) => challenge.action === action,
    );
    if (!challengeAction) return;

    const challenge = await this.prismaService.challenge.findUnique({
      where: { action: challengeAction.action },
    });
    if (!challenge) return;

    const userChallenge = await this.prismaService.userChallenge.upsert({
      where: {
        userId_challengeId: { userId, challengeId: challenge.id },
      },
      create: {
        userId,
        challengeId: challenge.id,
      },
      update: {},
    });

    if (userChallenge.actionCount >= challenge.requiredActionCount) return;

    await this.prismaService.userChallenge.update({
      where: { id: userChallenge.id },
      data: {
        actionCount: {
          increment: 1,
        },
        completed:
          userChallenge.actionCount + 1 === challenge.requiredActionCount,
      },
    });
  }

  async updateDailyChallenge(dto: EditDailyChallengeDto) {
    const challenge = await this.prismaService.challenge.findUnique({
      where: { id: dto.challengeId },
    });
    if (!challenge) throw new NotFoundException('Challenge not found');
    if (!challenge.active || challenge.endsBy < new Date())
      throw new BadRequestException('Challenge no longer active');

    if (dto.action) {
      const challengeActions = await this.getDailyChallengeActions();

      // Check if dto action route exists in challengeActions
      const challengeAction = challengeActions.find(
        (action) => action.action === dto.action,
      );
      if (!challengeAction) throw new BadRequestException('Invalid action');
    }

    if (dto.materialPointCategoryId) {
      const materialPointCategory =
        await this.materialPointsService.getMaterialPointCategoryById(
          dto.materialPointCategoryId,
        );
      if (!materialPointCategory)
        throw new BadRequestException('Invalid material point category');
    }

    delete dto.challengeId;

    return this.prismaService.challenge.update({
      where: { id: challenge.id },
      data: {
        ...dto,
        reward: dto.reward ? dto.reward.toString() : challenge.reward,
      },
    });
  }

  async updateLeaderboardChallenge(dto: EditLeaderboardChallengeDto) {
    let challenge = await this.prismaService.challenge.findUnique({
      where: { id: dto.challengeId },
    });
    if (!challenge) throw new NotFoundException('Challenge not found');
    if (!challenge.active || challenge.endsBy < new Date())
      throw new BadRequestException('Challenge no longer active');

    if (dto.title) {
      const activeChallenge = await this.prismaService.challenge.findFirst({
        where: {
          id: {
            not: challenge.id,
          },
          title: dto.title,
          type: ChallengeType.LEADERBOARD_CHALLENGE,
          AND: [
            {
              active: true,
            },
            {
              endsBy: {
                gt: new Date(),
              },
            },
          ],
        },
      });
      if (activeChallenge)
        throw new BadRequestException(
          'An active leaderboard challenge currently exists with this title',
        );
    }

    delete dto.challengeId;
    challenge = await this.prismaService.challenge.update({
      where: {
        id: challenge.id,
      },
      data: dto,
    });

    if (dto.endsBy && challenge.endsBy !== dto.endsBy) {
      // Delete existing cron job
      this.schedulerRegistry.deleteCronJob(
        `${this.DEACTIVATE_LEADERBOARD_CHALLENGE_PREFIX}_${challenge.id}`,
      );

      // Schedule cron job to deactivate challenge by the end date
      const job = new CronJob(dto.endsBy, () => {
        this.deactivateChallenge(challenge.id);
        this.schedulerRegistry.deleteCronJob(
          `${this.DEACTIVATE_LEADERBOARD_CHALLENGE_PREFIX}_${challenge.id}`,
        );
      });

      this.schedulerRegistry.addCronJob(
        `${this.DEACTIVATE_LEADERBOARD_CHALLENGE_PREFIX}_${challenge.id}`,
        job,
      );
      job.start();
    }

    return challenge;
  }

  async claimDailyChallengeRewards(userId: string, challengeId: string) {
    const challenge = await this.prismaService.challenge.findUnique({
      where: { id: challengeId },
    });
    if (!challenge || !challenge.active || challenge.endsBy < new Date())
      throw new BadRequestException(
        'Challenge does not exist or is no longer active',
      );

    const userChallenge = await this.prismaService.userChallenge.findUnique({
      where: { userId_challengeId: { userId, challengeId } },
    });
    if (!userChallenge)
      throw new BadRequestException('User is yet to perform challenge');

    if (!userChallenge.completed)
      throw new BadRequestException('Challenge not yet completed');
    if (userChallenge.claimed)
      throw new BadRequestException('Challenge rewards already claimed');

    await this.materialPointsService.increaseUserMaterialPoint(
      challenge.materialPointCategoryId,
      Number(challenge.reward) || 0,
      userId,
    );

    await this.prismaService.userChallenge.update({
      where: { id: userChallenge.id },
      data: {
        claimed: true,
      },
    });

    return {
      message: 'Challenge rewards claimed successfully',
    };
  }

  async deactivateChallenge(id: string) {
    const challenge = await this.prismaService.challenge.findUnique({
      where: { id },
    });
    if (!challenge) throw new NotFoundException('Challenge not found');

    if (!challenge.active)
      throw new BadRequestException('Challenge already deactivated');

    return this.prismaService.challenge.update({
      where: { id },
      data: {
        active: false,
      },
    });
  }

  async deleteChallenge(id: string) {
    const challenge = await this.prismaService.challenge.findUnique({
      where: { id },
    });
    if (!challenge) throw new NotFoundException('Challenge not found');

    return this.prismaService.challenge.delete({ where: { id } });
  }
}

@Injectable()
export class LeaderboardService extends BaseService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly usersService: UsersService,
  ) {
    super();
  }

  async getUserRankInChallenge(userId: string, challengeId: string) {
    const user = await this.usersService.getUser(userId);
    if (!user) throw new NotFoundException('User not found');

    const challenge = await this.prismaService.challenge.findUnique({
      where: { id: challengeId },
    });
    if (!challenge) throw new NotFoundException('Challenge not found');

    const userChallenge = await this.prismaService.userChallenge.upsert({
      where: {
        userId_challengeId: { userId, challengeId },
      },
      create: {
        userId,
        challengeId,
        votes: 0,
      },
      update: {},
    });

    // Get the rank of the user based on votes
    const rankResult = await this.prismaService.$queryRaw<
      { rank: bigint }[]
    >`SELECT rank FROM (
       SELECT user_id, challenge_id, votes, RANK() OVER (ORDER BY votes DESC) as rank
       FROM user_challenges
       WHERE votes IS NOT NULL
     ) ranked
     WHERE user_id = ${userId} AND challenge_id = ${challengeId}`;

    return {
      ...userChallenge,
      rank: rankResult[0].rank.toString(),
    };
  }

  async getChallengeLeaderboard(
    challengeId: string,
    page: number,
    limit: number,
  ) {
    const challenge = await this.prismaService.challenge.findUnique({
      where: { id: challengeId },
    });
    if (!challenge) throw new NotFoundException('Challenge not found');

    const [leaderboard, total] = await this.prismaService.$transaction([
      this.prismaService.userChallenge.findMany({
        where: {
          challengeId: challengeId,
          votes: {
            gt: 0,
          },
        },
        orderBy: {
          votes: 'desc',
        },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: {
            select: {
              name: true,
              basicDetails: true,
            },
          },
        },
      }),
      this.prismaService.userChallenge.count({
        where: {
          challengeId: challengeId,
        },
      }),
    ]);

    let rankMap: Record<string, bigint>;

    if (leaderboard.length > 0) {
      // Get leaderboard ranks using raw SQL query
      const rankResults = await this.prismaService.$queryRaw<
        { user_id: string; rank: bigint }[]
      >`WITH ranked_user_challenges AS (
         SELECT user_id, challenge_id, RANK() OVER (ORDER BY votes DESC) as rank
         FROM user_challenges
         WHERE votes IS NOT NULL
       )
       SELECT user_id, challenge_id, rank FROM ranked_user_challenges
       WHERE user_id IN (${Prisma.join(leaderboard.map((uc) => uc.userId))}) AND challenge_id = ${challengeId}`;

      // Map the rank results to a dictionary for quick lookup
      rankMap = rankResults.reduce(
        (acc, cur) => {
          acc[cur.user_id] = cur.rank;
          return acc;
        },
        {} as Record<string, bigint>,
      );
    }

    // Add rank to the leaderboard
    const leaderBoardWithRank = leaderboard.map((uc) => ({
      ...uc,
      rank: rankMap[uc.userId].toString() || null,
    }));

    return {
      leaderboard: leaderBoardWithRank,
      meta: this.getPagination(leaderboard.length, total, page, limit),
    };
  }
}
