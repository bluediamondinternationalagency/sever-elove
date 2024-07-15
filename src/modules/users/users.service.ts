import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserAdvancedDetail, UserBasicDetail } from '@prisma/client';
import { BaseService } from '../core/base.service';
import { EmailService } from '../email/email.service';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateAdvancedDetailsDto, UpdateBasicDetailsDto } from './users.dto';

@Injectable()
export class UsersService extends BaseService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly emailService: EmailService,
    private readonly configService: ConfigService,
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
        basicDetails: true,
        advancedDetails: true,
        materialPoints: true,
        gestureOverview: true,
      },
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

    // Calculate how complete the user's advanced details will be with the new changes
    const completion = await this.calculateDetailsCompletion(
      user.basicDetails
        ? { ...user.basicDetails, ...basicDetailsDto }
        : basicDetailsDto,
    );

    let basicDetails = user.basicDetails;

    if (!basicDetails)
      basicDetails = await this.prismaService.userBasicDetail.create({
        data: {
          ...basicDetailsDto,
          completion,
          userId: id,
        },
      });
    else
      basicDetails = await this.prismaService.userBasicDetail.update({
        where: {
          userId: id,
        },
        data: { ...basicDetailsDto, completion },
      });

    // Update user name (if in dto) and profile visibility
    user = await this.prismaService.user.update({
      where: {
        id,
      },
      data: {
        ...(name && { name }),
        profileVisibility: await this.calculateProfileVisibility(
          basicDetails.completion,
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
        basicDetails: true,
        advancedDetails: true,
        materialPoints: true,
        gestureOverview: true,
      },
    });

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

    let advancedDetails = user.advancedDetails;

    if (!advancedDetails)
      advancedDetails = await this.prismaService.userAdvancedDetail.create({
        data: {
          ...dto,
          completion,
          userId: id,
        },
      });
    else
      advancedDetails = await this.prismaService.userAdvancedDetail.update({
        where: {
          userId: id,
        },
        data: { ...dto, completion },
      });

    // update profile visibility
    user = await this.prismaService.user.update({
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
        phoneNumberVerified: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
        basicDetails: true,
        advancedDetails: true,
        materialPoints: true,
        gestureOverview: true,
      },
    });

    return user;
  }

  async deleteUser(id: string) {
    const user = await this.getUser(id);
    if (!user) throw new NotFoundException('User not found');

    await this.emailService
      .sendEmail({
        subject: "We're Sorry to See You Go!",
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

    return this.prismaService.user.update({
      where: {
        id,
      },
      data: {
        deleted: true,
      },
    });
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
