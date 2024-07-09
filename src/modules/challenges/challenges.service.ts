import { BadRequestException, Injectable, RequestMethod } from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants';
import { MetadataScanner, ModulesContainer, Reflector } from '@nestjs/core';
import { SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { CreateDailyChallengeDto } from './challenges.dto';

type ChallengeActions = {
  route: string;
  summary?: string;
};

@Injectable()
export class ChallengesService {
  private readonly EXCLUDED_ROUTES = [
    'auth',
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
    private readonly usersService: UsersService,
  ) {}

  async getChallengeActions(): Promise<ChallengeActions[]> {
    const modules = [...this.modulesContainer.values()];
    const routes: any[] = [];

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

            routes.push({
              controller: controllerPath,
              route: routePath,
              summary: apiOperationTags['summary'],
            });
          }
        }
      }
    }

    return routes;
  }

  async getAllChallenges() {
    return this.prismaService.challenge.findMany();
  }

  async getActiveChallenges() {
    return this.prismaService.challenge.findMany({
      where: {
        active: true,
      },
    });
  }

  async getChallengeById(id: string) {
    return this.prismaService.challenge.findUnique({ where: { id } });
  }

  async createDailyChallenge(dto: CreateDailyChallengeDto) {
    const challengeActions = await this.getChallengeActions();

    // Check if dto action route exists in challengeActions
    const challengeAction = challengeActions.find(
      (action) => action.route === dto.action,
    );
    if (!challengeAction) throw new BadRequestException('Invalid action');

    // TODO: Update to make use of material points service
    const materialPoint = await this.prismaService.materialPoint.findUnique({
      where: { id: dto.materialPointId },
    });
    if (!materialPoint) throw new BadRequestException('Invalid material point');

    const challenge = await this.prismaService.challenge.create({
      data: dto,
    });

    // Schedule cron job to deactivate challenge by the end of the day
    const endOfDayDate = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      new Date().getDate(),
      23,
      59,
      59,
    );
    const job = new CronJob(endOfDayDate, () => {
      this.deactivateChallenge(challenge.id);
      this.schedulerRegistry.deleteCronJob(
        `deactivateChallenge_${challenge.id}`,
      );
    });

    this.schedulerRegistry.addCronJob(
      `deactivateChallenge_${challenge.id}`,
      job,
    );
    job.start();

    return challenge;
  }

  async updateUserChallenge(userId: string, route: string) {
    const challengeActions = await this.getChallengeActions();
    const challengeAction = challengeActions.find(
      (action) => action.route === route,
    );
    if (!challengeAction) return;

    const challenge = await this.prismaService.challenge.findUnique({
      where: { id: challengeAction.route },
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

    if (userChallenge.actionCount === challenge.requiredActionCount) return;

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

  // TODO: Implement update challenge
  async updateChallenge() {}

  async claimChallengeRewards(userId: string, challengeId: string) {
    const challenge = await this.prismaService.userChallenge.findUnique({
      where: { userId_challengeId: { userId, challengeId } },
    });
    if (!challenge) throw new Error('User is yet to perform challenge');

    if (!challenge.completed) throw new Error('Challenge not yet completed');
    if (challenge.claimed) throw new Error('Challenge rewards already claimed');

    // TODO: Update user material points
  }

  async deactivateChallenge(id: string) {
    return this.prismaService.challenge.update({
      where: { id },
      data: {
        active: false,
      },
    });
  }

  async deleteChallenge(id: string) {
    return this.prismaService.challenge.delete({ where: { id } });
  }
}
