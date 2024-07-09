import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Request } from 'express';
import { AllowAllRoles, AllowedRoles } from '../auth/decorators/auth.decorator';
import { AuthGuard } from '../auth/guards/auth.guard';
import { CreateMaterialPointsCategoryDto } from './material_points.dto';
import { MaterialPointsService } from './material_points.service';

@ApiTags('material-points')
@Controller('material-points')
export class MaterialPointsController {
  constructor(private readonly materialPointsService: MaterialPointsService) {}

  @Get('categories')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get all material point categories' })
  async getMaterialPointCategories() {
    return this.materialPointsService.getMaterialPointCategories();
  }

  @Get('categories/:id')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get material point category by id' })
  async getMaterialPointCategoryById(@Param('id') id: string) {
    const category =
      await this.materialPointsService.getMaterialPointCategoryById(id);
    if (!category)
      throw new NotFoundException('Material Point Category not found');

    return category;
  }

  @Get('user/:id')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Get user material points' })
  async getUserMaterialPoints(@Param('id') id: string) {
    return this.materialPointsService.getUserMaterialPoints(id);
  }

  @Post('categories')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.SUPERADMIN)
  @ApiOperation({ summary: 'Create material point category' })
  async createMaterialPointCategory(
    @Body() dto: CreateMaterialPointsCategoryDto,
  ) {
    return this.materialPointsService.createMaterialPointCategory(dto);
  }

  @Post('user/:id')
  @UseGuards(AuthGuard)
  @AllowAllRoles()
  @ApiOperation({ summary: 'Add material point category to user' })
  async addMaterialPointCategoryToUser(
    @Param('id') id: string,
    @Req() req: Request,
  ) {
    return this.materialPointsService.addMaterialPointCategoryToUser(
      id,
      req.user.id,
    );
  }

  @Delete('categories/:id')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.SUPERADMIN)
  @ApiOperation({ summary: 'Delete material point category' })
  async deleteMaterialPointCategory(@Param('id') id: string) {
    return this.materialPointsService.deleteMaterialPointCategory(id);
  }
}
