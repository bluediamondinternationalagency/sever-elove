import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './users.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prismaService: PrismaService) {}

  getMatches() {}

  async updateProfile(id: string, dto: UpdateProfileDto) {
    let user = await this.prismaService.user.findUnique({
      where: {
        id,
      },
    });
    if (!user) throw new NotFoundException('User not found');

    user = await this.prismaService.user.update({
      where: {
        id,
      },
      data: dto,
    });

    return user;
  }
}
