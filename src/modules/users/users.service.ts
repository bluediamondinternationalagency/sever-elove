import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './users.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prismaService: PrismaService) {}

  getMatches() {}

  async updateProfile(id: string, dto: UpdateProfileDto) {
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

    return user;
  }
}
