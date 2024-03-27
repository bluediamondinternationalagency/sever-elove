import { Injectable, NotFoundException } from '@nestjs/common';
import { hash } from 'src/lib/bcrypt';
import { BaseService } from '../core/base.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  UpdatePrimaryDetailsDto,
  UpdateSecondaryDetailsDto,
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
          profile: true,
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
        profile: true,
        materialPoints: true,
        gestureOverview: true,
      },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updatePrimaryDetails(id: string, dto: UpdatePrimaryDetailsDto) {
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
        profile: true,
        materialPoints: true,
        gestureOverview: true,
      },
    });

    // omit sensitive information
    delete user.password;
    delete user.pin;

    return user;
  }

  async updateSecondaryDetails(id: string, dto: UpdateSecondaryDetailsDto) {
    // TODO: Update user profile visibility

    const user = await this.prismaService.user.findUnique({
      where: {
        id,
      },
      include: {
        profile: true,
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

    let profile = user.profile;

    if (!profile)
      profile = await this.prismaService.profile.create({
        data: {
          ...dto,
          userId: id,
        },
      });
    else
      profile = await this.prismaService.profile.update({
        where: {
          userId: id,
        },
        data: dto,
      });

    user.profile = profile;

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
}
