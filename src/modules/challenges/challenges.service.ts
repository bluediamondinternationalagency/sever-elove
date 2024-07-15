import {
  BadRequestException,
  Injectable,
  NotFoundException,
  RequestMethod,
} from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants';
import { MetadataScanner, ModulesContainer, Reflector } from '@nestjs/core';
import { SchedulerRegistry } from '@nestjs/schedule';
import { ChallengeType, Role } from '@prisma/client';
import { CronJob } from 'cron';
import { MaterialPointsService } from '../material_points/material_points.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateDailyChallengeDto,
  EditDailyChallengeDto,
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

  constructor(
    private readonly modulesContainer: ModulesContainer,
    private readonly reflector: Reflector,
    private readonly metadataScanner: MetadataScanner,
    private readonly prismaService: PrismaService,
    private readonly schedulerRegistry: SchedulerRegistry,
    private readonly materialPointsService: MaterialPointsService,
  ) {}

  async getUserDailyChallenges(userId: string) {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
      include: {
        userChallenges: {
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

    return user.userChallenges;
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
        active: true,
        type: ChallengeType.DAILY_CHALLENGE,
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
        active: true,
      },
    });
    if (activeChallenge)
      throw new BadRequestException(
        'An active challenge currently exists for this action',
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

    const DEACTIVATE_DAILY_CHALLENGE_PREFIX = 'DEACTIVATE_DAILY_CHALLENGE';

    // Schedule cron job to deactivate challenge by the end of the day
    const job = new CronJob(endOfDayDate, () => {
      this.deactivateChallenge(challenge.id);
      this.schedulerRegistry.deleteCronJob(
        `${DEACTIVATE_DAILY_CHALLENGE_PREFIX}_${challenge.id}`,
      );
    });

    this.schedulerRegistry.addCronJob(
      `${DEACTIVATE_DAILY_CHALLENGE_PREFIX}_${challenge.id}`,
      job,
    );
    job.start();

    return challenge;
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

  async updateChallenge(dto: EditDailyChallengeDto) {
    const challenge = await this.prismaService.challenge.findUnique({
      where: { id: dto.challengeId },
    });
    if (!challenge) throw new NotFoundException('Challenge not found');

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
