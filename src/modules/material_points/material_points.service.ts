import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMaterialPointsCategoryDto } from './material_points.dto';

export type UserMaterialPointBreakdown = Array<{
  id: string;
  title: string;
  description: string;
  points: number;
}>;

@Injectable()
export class MaterialPointsService {
  constructor(private readonly prismaService: PrismaService) {}

  async getMaterialPointCategories() {
    return this.prismaService.materialPointCategory.findMany();
  }

  async getMaterialPointCategoryById(id: string) {
    return this.prismaService.materialPointCategory.findUnique({
      where: {
        id,
      },
    });
  }

  async getUserMaterialPoints(userId: string) {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
    });
    if (!user) throw new NotFoundException('User not found');

    let userMaterialPoints =
      await this.prismaService.userMaterialPoint.findUnique({
        where: { userId },
      });

    if (!userMaterialPoints)
      userMaterialPoints = await this.prismaService.userMaterialPoint.create({
        data: {
          userId,
          breakdown: [],
          total: 0,
        },
      });

    return userMaterialPoints;
  }

  async createMaterialPointCategory(dto: CreateMaterialPointsCategoryDto) {
    const categoryExist =
      await this.prismaService.materialPointCategory.findUnique({
        where: { title: dto.title },
      });
    if (categoryExist) throw new NotFoundException('Category already exists');

    return this.prismaService.materialPointCategory.create({ data: dto });
  }

  async addMaterialPointCategoryToUser(
    materialPointCategoryId: string,
    userId: string,
  ) {
    const materialPointCategory =
      await this.prismaService.materialPointCategory.findUnique({
        where: { id: materialPointCategoryId },
      });
    if (!materialPointCategory)
      throw new NotFoundException('Material Point Category not found');

    let userMaterialPoints =
      await this.prismaService.userMaterialPoint.findUnique({
        where: { userId },
      });

    if (!userMaterialPoints)
      userMaterialPoints = await this.prismaService.userMaterialPoint.create({
        data: { userId },
      });

    let userMaterialPointBreakdown =
      (userMaterialPoints.breakdown as UserMaterialPointBreakdown) || [];
    const newCategory = {
      id: materialPointCategoryId,
      description: materialPointCategory.description,
      title: materialPointCategory.title,
      points: 0,
    };

    if (!userMaterialPoints) userMaterialPointBreakdown = [newCategory];
    else userMaterialPointBreakdown.push(newCategory);

    return this.prismaService.userMaterialPoint.upsert({
      where: { userId },
      create: {
        userId,
        breakdown: userMaterialPointBreakdown,
        total: userMaterialPointBreakdown.reduce((a, b) => a + b.points, 0),
      },
      update: {
        breakdown: userMaterialPointBreakdown,
        total: userMaterialPointBreakdown.reduce((a, b) => a + b.points, 0),
      },
    });
  }

  async increaseUserMaterialPoint(
    materialPointCategoryId: string,
    points: number,
    userId: string,
  ) {
    let userMaterialPoints =
      await this.prismaService.userMaterialPoint.findUnique({
        where: { userId },
      });

    if (
      !userMaterialPoints ||
      !userMaterialPoints.breakdown ||
      (userMaterialPoints.breakdown as UserMaterialPointBreakdown).findIndex(
        (category) => category.id === materialPointCategoryId,
      ) === -1
    )
      userMaterialPoints = await this.addMaterialPointCategoryToUser(
        materialPointCategoryId,
        userId,
      );

    const userMaterialPointBreakdown =
      userMaterialPoints.breakdown as UserMaterialPointBreakdown;

    const index = userMaterialPointBreakdown.findIndex(
      (category) => category.id === materialPointCategoryId,
    );
    userMaterialPointBreakdown[index].points += points;

    await this.prismaService.userMaterialPoint.update({
      where: { userId },
      data: {
        total: userMaterialPoints.total + points,
        breakdown: userMaterialPointBreakdown,
      },
    });
  }

  async deleteMaterialPointCategory(materialPointCategoryId: string) {
    const category = await this.prismaService.materialPointCategory.findUnique({
      where: { id: materialPointCategoryId },
    });
    if (!category) throw new NotFoundException('Category not found');

    await this.prismaService.materialPointCategory.delete({
      where: { id: materialPointCategoryId },
    });
  }
}
