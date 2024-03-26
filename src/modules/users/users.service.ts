import { Injectable, NotFoundException } from '@nestjs/common';
import { hash } from 'src/lib/bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import {
  UpdatePrimaryDetailsDto,
  UpdateSecondaryDetailsDto,
} from './users.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prismaService: PrismaService) {}

  async updatePrimaryDetails(id: string, dto: UpdatePrimaryDetailsDto) {
    const userCount = await this.prismaService.user.count({
      where: {
        id,
      },
    });
    if (userCount === 0) throw new NotFoundException('User not found');

    // Update user details making sure to hash pin or password if it is provided
    if (dto.pin) dto.pin = await hash(dto.pin);
    if (dto.password) dto.password = await hash(dto.password);

    const user = await this.prismaService.user.update({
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
}
