import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SchedulerRegistry } from '@nestjs/schedule';
import { UserAdvancedDetail, UserBasicDetail } from '@prisma/client';
import { CronJob } from 'cron';
import { generateRandomNumString } from 'src/utils/misc';
import { BaseService } from '../core/base.service';
import { EmailService } from '../email/email.service';
import { UserMaterialPointBreakdown } from '../material_points/material_points.service';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import {
  SuspendUserDto,
  UpdateAdvancedDetailsDto,
  UpdateBasicDetailsDto,
  UpdateRecommendationFilterDto,
} from './users.dto';

@Injectable()
export class UsersService extends BaseService {
  private readonly deleteAccountPrefix = 'DELETE_ACCOUNT';
  private readonly permanentDeleteUserPrefix = 'PERMANENT_DELETE_USER';
  private readonly userSuspensionPrefix = 'USER_SUSPENSION';

  constructor(
    private readonly prismaService: PrismaService,
    private readonly redisService: RedisService,
    private readonly emailService: EmailService,
    private readonly configService: ConfigService,
    private readonly schedulerRegistry: SchedulerRegistry,
  ) {
    super();
  }

  async getUsers(page: number, limit: number) {
    const [users, total] = await this.prismaService.$transaction([
      this.prismaService.user.findMany({
        where: {
          deleted: false,
        },
        skip: (page - 1) * limit,
        take: limit,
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
      }),
      this.prismaService.user.count({
        where: {
          deleted: false,
        },
      }),
    ]);

    return {
      users,
      meta: this.getPagination(users.length, total, page, limit),
    };
  }

  async getUserCount() {
    const [total, male, female] = await this.prismaService.$transaction([
      this.prismaService.user.count({
        where: {
          deleted: false,
        },
      }),
      this.prismaService.user.count({
        where: {
          deleted: false,
          gender: 'MALE',
        },
      }),
      this.prismaService.user.count({
        where: {
          deleted: false,
          gender: 'FEMALE',
        },
      }),
    ]);

    return { total, male, female };
  }

  async getUser(id: string) {
    return this.prismaService.user.findUnique({
      where: {
        id,
        deleted: false,
      },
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
        recommendationFilter: true,
        basicDetails: true,
        advancedDetails: true,
        materialPoints: true,
        gestureOverview: true,
      },
    });
  }

  async getUserRecommendationFilter(userId: string) {
    const user = await this.getUser(userId);
    if (!user) throw new NotFoundException('User not found');

    return this.prismaService.userRecommendationFilter.upsert({
      where: { userId },
      create: {
        userId,
      },
      update: {},
    });
  }

  async searchUsers(query: string, page: number, limit: number) {
    const [users, total] = await this.prismaService.$transaction([
      this.prismaService.user.findMany({
        where: {
          deleted: false,
          name: {
            contains: query,
            mode: 'insensitive',
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          basicDetails: true,
          advancedDetails: true,
          materialPoints: true,
        },
      }),
      this.prismaService.user.count({
        where: {
          deleted: false,
          name: {
            contains: query,
            mode: 'insensitive',
          },
        },
      }),
    ]);

    return {
      users,
      meta: this.getPagination(users.length, total, page, limit),
    };
  }

  async updateRecommendationFilter(
    userId: string,
    dto: UpdateRecommendationFilterDto,
  ) {
    const user = await this.getUser(userId);
    if (!user) throw new NotFoundException('User not found');

    if (dto.personalityTraits === null) dto.personalityTraits = [];

    return this.prismaService.userRecommendationFilter.upsert({
      where: { userId },
      create: { userId, ...dto },
      update: dto,
    });
  }

  async updateBasicDetails(id: string, dto: UpdateBasicDetailsDto) {
    let user = await this.getUser(id);
    if (!user) throw new NotFoundException('User not found');

    // if dob was provided in dto, ensure user is up to 18
    if (dto.dob) {
      const age = new Date().getFullYear() - new Date(dto.dob).getFullYear();
      if (age < 18) throw new NotFoundException('User must be 18 or older');
    }

    // Set uploads to an empty array if null
    if (dto.uploads === null) dto.uploads = [];

    const { name, ...basicDetailsDto } = dto;

    // Calculate how complete the user's basic details will be with the new changes
    const completion = await this.calculateDetailsCompletion(
      user.basicDetails
        ? { ...user.basicDetails, ...basicDetailsDto }
        : basicDetailsDto,
    );

    const basicDetails = user.basicDetails;

    // Award/Deduct material points to the user based on completion levels
    const userEarnedMaterialPoints = user.materialPoints
      ? (user.materialPoints.breakdown as UserMaterialPointBreakdown).reduce(
          (a, b) => a + b.points,
          0,
        )
      : 0;
    const difference = completion - basicDetails.completion;
    const materialPointsToReward = (5 * difference) / 10;

    let userNewMaterialPoints = 0;

    if (
      (user.materialPoints?.total || 0) + materialPointsToReward <
      userEarnedMaterialPoints
    )
      userNewMaterialPoints = userEarnedMaterialPoints;
    else {
      userNewMaterialPoints =
        (user.materialPoints?.total || 0) + materialPointsToReward;
    }

    [, , user] = await this.prismaService.$transaction([
      this.prismaService.userBasicDetail.upsert({
        where: { userId: id },
        create: {
          ...basicDetailsDto,
          completion,
          userId: id,
        },
        update: { ...basicDetailsDto, completion },
      }),
      this.prismaService.userMaterialPoint.upsert({
        where: { userId: id },
        create: {
          userId: id,
          total: userNewMaterialPoints,
        },
        update: {
          total: userNewMaterialPoints,
        },
      }),
      this.prismaService.user.update({
        where: {
          id,
        },
        data: {
          // Update user name (if in dto) and profile visibility
          ...(name && { name }),
          profileVisibility: await this.calculateProfileVisibility(
            completion,
            user.advancedDetails?.completion || 0,
          ),
        },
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
          blockedUsers: true,
          blockedBy: true,
          basicDetails: true,
          recommendationFilter: true,
          advancedDetails: true,
          materialPoints: true,
          gestureOverview: true,
        },
      }),
    ]);

    return user;
  }

  async updateAdvancedDetails(id: string, dto: UpdateAdvancedDetailsDto) {
    let user = await this.getUser(id);
    if (!user) throw new NotFoundException('User not found');

    // if personalCharacteristics and languagesSpoken are null, set them to an empty array
    if (dto.personalCharacteristics === null) dto.personalCharacteristics = [];
    if (dto.languagesSpoken === null) dto.languagesSpoken = [];

    // Calculate how complete the user's advanced details will be with the new changes
    const completion = await this.calculateDetailsCompletion(
      user.advancedDetails ? { ...user.advancedDetails, ...dto } : dto,
    );

    const advancedDetails = user.advancedDetails;

    // Award/Deduct material points to the user based on completion levels
    const userEarnedMaterialPoints = user.materialPoints
      ? (user.materialPoints.breakdown as UserMaterialPointBreakdown).reduce(
          (a, b) => a + b.points,
          0,
        )
      : 0;
    const difference = completion - advancedDetails.completion;
    const materialPointsToReward = (5 * difference) / 10;

    let userNewMaterialPoints = 0;

    if (
      (user.materialPoints?.total || 0) + materialPointsToReward <
      userEarnedMaterialPoints
    )
      userNewMaterialPoints = userEarnedMaterialPoints;
    else {
      userNewMaterialPoints =
        (user.materialPoints?.total || 0) + materialPointsToReward;
    }

    [, , user] = await this.prismaService.$transaction([
      this.prismaService.userAdvancedDetail.upsert({
        where: { userId: id },
        create: {
          ...dto,
          completion,
          userId: id,
        },
        update: { ...dto, completion },
      }),
      this.prismaService.userMaterialPoint.upsert({
        where: { userId: id },
        create: {
          userId: id,
          total: userNewMaterialPoints,
        },
        update: {
          total: userNewMaterialPoints,
        },
      }),
      this.prismaService.user.update({
        where: {
          id,
        },
        data: {
          profileVisibility: await this.calculateProfileVisibility(
            user.basicDetails?.completion || 0,
            advancedDetails.completion,
          ),
        },
        select: {
          id: true,
          email: true,
          phoneNumber: true,
          name: true,
          gender: true,
          profileVisibility: true,
          plan: true,
          deleted: true,
          suspended: true,
          phoneNumberVerified: true,
          emailVerified: true,
          createdAt: true,
          updatedAt: true,
          blockedUsers: true,
          blockedBy: true,
          basicDetails: true,
          recommendationFilter: true,
          advancedDetails: true,
          materialPoints: true,
          gestureOverview: true,
        },
      }),
    ]);

    return user;
  }

  async requestAccountDeletion(email: string) {
    const user = await this.prismaService.user.findUnique({
      where: { email },
      select: { email: true, name: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const otp = generateRandomNumString(6);

    await this.redisService.save(
      `${this.deleteAccountPrefix}:${email}`,
      otp,
      600, // 10 minutes expiration
    );

    await this.emailService.sendEmail({
      recipient: user.email,
      subject: 'Account Deletion Request',
      htmlPart: `
        <p>Hello ${user.name},</p>
        <p>We received a request to delete your R4M account.</p>
        <p>Your confirmation code is: <strong>${otp}</strong></p>
        <p>This code will expire in 10 minutes.</p>
        <p>If you did not request this deletion, please ignore this email and ensure your account is secure.</p>
      `,
    });

    return { message: 'Deletion confirmation code sent to your email' };
  }

  async confirmAccountDeletion(email: string, otp: string) {
    const storedOtp = await this.redisService.get(
      `${this.deleteAccountPrefix}:${email}`,
    );

    if (!storedOtp || storedOtp !== otp) {
      throw new BadRequestException('Invalid or expired confirmation code');
    }

    await this.redisService.save(
      `${this.deleteAccountPrefix}:${email}:confirmed`,
      'true',
      300, // 5 minutes to complete deletion
    );

    return { message: 'Account deletion confirmed' };
  }

  async deleteUser(email: string) {
    const confirmed = await this.redisService.checkExists(
      `${this.deleteAccountPrefix}:${email}:confirmed`,
    );

    if (!confirmed) {
      throw new BadRequestException('Account deletion must be confirmed first');
    }

    let user = await this.prismaService.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
      },
    });

    if (!user) throw new NotFoundException('User not found');

    user = await this.prismaService.user.update({
      where: {
        id: user.id,
      },
      data: {
        deleted: true,
        deletedAt: new Date(),
      },
    });

    await this.emailService
      .sendEmail({
        subject: "We're Sorry to See You Go!",
        templateId: this.configService.getOrThrow(
          'ACCOUNT_DEACTIVATION_TEMPLATE_ID',
        ),
        variables: {
          name: user.name,
        },
        recipient: user.email,
      })
      .catch((err) =>
        console.error('Error sending account deletion email', err),
      );

    await this.redisService.delete(
      `${this.deleteAccountPrefix}:${email}:confirmed`,
    );

    // Schedule permanent deletion after 30 days
    const permanentDeletionDate = new Date();
    permanentDeletionDate.setDate(permanentDeletionDate.getDate() + 30);

    const job = new CronJob(permanentDeletionDate, async () => {
      // Check if user is still marked as deleted (hasn't recovered account)
      const userStatus = await this.prismaService.user.findUnique({
        where: { id: user.id },
        select: { deleted: true },
      });

      if (userStatus?.deleted) {
        await this.prismaService.user.delete({ where: { id: user.id } });

        await this.emailService
          .sendEmail({
            subject: 'Account Permanently Deleted',
            templateId: this.configService.getOrThrow(
              'ACCOUNT_DELETION_TEMPLATE_ID',
            ),
            variables: {
              name: user.name,
            },
            recipient: user.email,
          })
          .catch((err) =>
            console.error('Error sending account deletion email', err),
          );
      }

      this.schedulerRegistry.deleteCronJob(
        `${this.permanentDeleteUserPrefix}_${user.id}`,
      );
    });

    this.schedulerRegistry.addCronJob(
      `${this.permanentDeleteUserPrefix}_${user.id}`,
      job,
    );
    job.start();

    return user;
  }

  async getBlockedUsers(userId: string) {
    return this.prismaService.user.findMany({
      where: { blockedBy: { some: { id: userId } } },
    });
  }

  async blockUser(id: string, userId: string) {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        blockedUsers: true,
      },
    });
    if (!user) throw new NotFoundException('User not found');
    if (user.blockedUsers.some((blockedUser) => blockedUser.id === id))
      throw new BadRequestException('User already blocked');

    return this.prismaService.user.update({
      where: { id: userId },
      data: {
        blockedUsers: {
          connect: { id },
        },
      },
    });
  }

  async unblockUser(id: string, userId: string) {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        blockedUsers: true,
      },
    });
    if (!user) throw new NotFoundException('User not found');
    if (!user.blockedUsers.some((blockedUser) => blockedUser.id === id))
      throw new BadRequestException('User not blocked');

    return this.prismaService.user.update({
      where: { id: userId },
      data: {
        blockedUsers: {
          disconnect: { id },
        },
      },
    });
  }

  async suspendUser(userId: string, adminId: string, dto: SuspendUserDto) {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, suspended: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.suspended) {
      throw new BadRequestException('User is already suspended');
    }

    const suspensionEndDate = dto.durationDays
      ? new Date(Date.now() + dto.durationDays * 24 * 60 * 60 * 1000)
      : null;

    const updatedUser = await this.prismaService.user.update({
      where: { id: userId },
      data: {
        suspended: true,
        suspendedById: adminId,
        suspendedAt: new Date(),
      },
      include: {
        suspendedBy: true,
      },
    });

    // Send suspension email
    await this.emailService.sendEmail({
      recipient: user.email,
      subject: 'Account Suspended',
      htmlPart: `
        <p>Hello ${user.name},</p>
        <p>Your account has been suspended ${
          dto.durationDays ? `for ${dto.durationDays} days` : 'permanently'
        }.</p>
        <p>Reason: ${dto.reason}</p>
        ${
          dto.durationDays
            ? `<p>Your account will be automatically unsuspended on ${suspensionEndDate.toLocaleDateString()}</p>`
            : ''
        }
        <p>If you believe this was done in error, please contact support.</p>
      `,
    });

    // If temporary suspension, schedule unsuspension
    if (suspensionEndDate) {
      const job = new CronJob(suspensionEndDate, async () => {
        await this.unsuspendUser(userId);
        this.schedulerRegistry.deleteCronJob(
          `${this.userSuspensionPrefix}_${userId}`,
        );
      });

      this.schedulerRegistry.addCronJob(
        `${this.userSuspensionPrefix}_${userId}`,
        job,
      );
      job.start();
    }

    return updatedUser;
  }

  async unsuspendUser(userId: string) {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, suspended: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.suspended) {
      throw new BadRequestException('User is not suspended');
    }

    const updatedUser = await this.prismaService.user.update({
      where: { id: userId },
      data: {
        suspended: false,
        suspendedById: null,
        suspendedAt: null,
      },
    });

    // Send unsuspension email
    await this.emailService.sendEmail({
      recipient: user.email,
      subject: 'Account Unsuspended',
      htmlPart: `
        <p>Hello ${user.name},</p>
        <p>Your account has been unsuspended. You can now access all features of the platform.</p>
        <p>Thank you for your patience.</p>
      `,
    });

    // Remove any existing unsuspension job
    try {
      this.schedulerRegistry.deleteCronJob(
        `${this.userSuspensionPrefix}_${userId}`,
      );
    } catch (error) {
      // Job might not exist if it was a permanent suspension
    }

    return updatedUser;
  }

  private async calculateDetailsCompletion(
    details: Partial<UserBasicDetail | UserAdvancedDetail>,
  ): Promise<number> {
    if (!details) return 0;

    // Remove fields that are not needed for completion calculation
    delete details.id;
    delete details.userId;
    delete details.createdAt;
    delete details.updatedAt;
    delete details.completion;

    // Calculate percentage of completion
    const totalFields = Object.keys(details).length;
    const completedFields = Object.keys(details).filter((key) => {
      if (Array.isArray(details[key])) return details[key].length > 0;
      else
        return (
          details[key] !== null &&
          details[key] !== undefined &&
          details[key] !== ''
        );
    });

    return (completedFields.length / totalFields) * 100;
  }

  private async calculateProfileVisibility(
    basicDetailsCompletion: number,
    advancedDetailsCompletion: number,
  ): Promise<number> {
    /**
     * The profile visibility percentage is calculated as follows:
     *
     * 10% (This is the default visibility without any basic/advanced details) + (45% of basic completion) + (45% of advanced completion)
     *
     * where the basic and advanced completion is the percentage of
     * completion of the user's basic and advanced details respectively.
     */
    return (
      10 +
      ((45 / 100) * (basicDetailsCompletion || 0) +
        (45 / 100) * (advancedDetailsCompletion || 0))
    );
  }
}
