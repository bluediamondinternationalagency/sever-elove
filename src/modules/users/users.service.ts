import { Injectable, NotFoundException } from '@nestjs/common';
import { UserAdvancedDetail, UserBasicDetail } from '@prisma/client';
import { hash } from 'src/lib/bcrypt';
import { BaseService } from '../core/base.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  UpdateAdvancedDetailsDto,
  UpdateBasicDetailsDto,
  UpdatePrimaryDetailsDto as UpdatePersonalInfoDto,
} from './users.dto';

@Injectable()
export class UsersService extends BaseService {
  constructor(private readonly prismaService: PrismaService) {
    super();
  }

  async getUsers(page: number, limit: number) {
    const [users, total] = await this.prismaService.$transaction([
      this.prismaService.user.findMany({
        skip: (page - 1) * limit,
        take: limit,
        include: {
          basicDetails: true,
          advancedDetails: true,
          materialPoints: true,
          gestureOverview: true,
        },
      }),
      this.prismaService.user.count(),
    ]);

    return {
      users,
      meta: this.getPagination(users.length, total, page, limit),
    };
  }

  async getUser(id: string) {
    const user = await this.prismaService.user.findUnique({
      where: {
        id,
      },
      include: {
        basicDetails: true,
        advancedDetails: true,
        materialPoints: true,
        gestureOverview: true,
      },
    });

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updatePersonalInfo(id: string, dto: UpdatePersonalInfoDto) {
    const userCount = await this.prismaService.user.count({
      where: {
        id,
      },
    });
    if (userCount === 0) throw new NotFoundException('User not found');

    // Update user details making sure to hash pin or password if it is provided
    if (dto.pin) dto.pin = await hash(dto.pin);

    // Ensure no other user has the same email
    let user = await this.prismaService.user.findUnique({
      where: {
        email: dto.email,
      },
    });
    if (user && user.id !== id)
      throw new NotFoundException(
        'Another account already exists under this email',
      );

    user = await this.prismaService.user.update({
      where: {
        id,
      },
      data: dto,
      include: {
        basicDetails: true,
        advancedDetails: true,
        materialPoints: true,
        gestureOverview: true,
      },
    });

    // omit sensitive information
    delete user.password;
    delete user.pin;

    return user;
  }

  async updateBasicDetails(id: string, dto: UpdateBasicDetailsDto) {
    let user = await this.prismaService.user.findUnique({
      where: {
        id,
      },
      include: {
        basicDetails: true,
        advancedDetails: true,
        materialPoints: true,
        gestureOverview: true,
      },
    });
    if (!user) throw new NotFoundException('User not found');

    // if dob was provided in dto, ensure user is up to 18
    if (dto.dob) {
      const age = new Date().getFullYear() - new Date(dto.dob).getFullYear();
      if (age < 18) throw new NotFoundException('User must be 18 or older');
    }

    // Calculate how complete the user's advanced details will be with the new changes
    const completion = await this.calculateDetailsCompletion(
      user.basicDetails ? { ...user.basicDetails, ...dto } : dto,
    );

    let basicDetails = user.basicDetails;

    if (!basicDetails)
      basicDetails = await this.prismaService.userBasicDetail.create({
        data: {
          ...dto,
          completion,
          userId: id,
        },
      });
    else
      basicDetails = await this.prismaService.userBasicDetail.update({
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
          basicDetails.completion,
          user.advancedDetails.completion,
        ),
      },
      include: {
        basicDetails: true,
        advancedDetails: true,
        materialPoints: true,
        gestureOverview: true,
      },
    });

    // omit sensitive information
    delete user.password;
    delete user.pin;

    return user;
  }

  async updateAdvancedDetails(id: string, dto: UpdateAdvancedDetailsDto) {
    let user = await this.prismaService.user.findUnique({
      where: {
        id,
      },
      include: {
        basicDetails: true,
        advancedDetails: true,
        materialPoints: true,
        gestureOverview: true,
      },
    });
    if (!user) throw new NotFoundException('User not found');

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
          user.basicDetails.completion,
          advancedDetails.completion,
        ),
      },
      include: {
        basicDetails: true,
        advancedDetails: true,
        materialPoints: true,
        gestureOverview: true,
      },
    });

    // omit sensitive information
    delete user.password;
    delete user.pin;

    return user;
  }

  async deleteUser(id: string) {
    // TODO: Send email to user to inform them of their account deletion
    const user = await this.prismaService.user.findUnique({
      where: {
        id,
      },
    });
    if (!user) throw new NotFoundException('User not found');

    return this.prismaService.user.delete({
      where: {
        id,
      },
    });
  }

  private async calculateDetailsCompletion(
    details: Partial<UserBasicDetail | UserAdvancedDetail>,
  ): Promise<number> {
    // Remove fields that are not needed for completion calculation
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, userId, createdAt, updatedAt, completion, ...userInfo } =
      details;

    // Calculate percentage of completion
    const totalFields = Object.keys(userInfo).length;
    const completedFields = Object.keys(userInfo).filter(
      (key) => userInfo[key] || userInfo[key] === 0,
    );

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
      ((45 / 100) * basicDetailsCompletion +
        (45 / 100) * advancedDetailsCompletion)
    );
  }
}
