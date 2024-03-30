import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class CrushesService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly usersService: UsersService,
  ) {}

  async getCrushes(userId: string) {
    const user = await this.usersService.getUser(userId);
    if (!user) throw new NotFoundException('User not found');

    return this.prismaService.crush.findMany({
      where: {
        userId,
      },
    });
  }

  async addCrush(userId: string, crushId: string) {
    const user = await this.usersService.getUser(userId);
    if (!user) throw new NotFoundException('User not found');

    const crush = await this.usersService.getUser(crushId);
    if (!crush) throw new NotFoundException('Crush not found');

    const crushExists = await this.prismaService.crush.findFirst({
      where: {
        userId,
        crushId,
      },
    });
    if (crushExists) throw new BadRequestException('Crush already exists');

    return this.prismaService.crush.create({
      data: {
        userId,
        crushId,
      },
    });
  }

  async removeCrush(userId: string, crushId: string) {
    const user = await this.usersService.getUser(userId);
    if (!user) throw new NotFoundException('User not found');

    const crush = await this.usersService.getUser(crushId);
    if (!crush) throw new NotFoundException('Crush not found');

    const crushExists = await this.prismaService.crush.findFirst({
      where: {
        userId,
        crushId,
      },
    });
    if (!crushExists)
      throw new BadRequestException('Crush does not exist for this user');

    return this.prismaService.crush.delete({
      where: {
        userId_crushId: {
          userId,
          crushId,
        },
      },
    });
  }
}
