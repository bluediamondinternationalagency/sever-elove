import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { AccessRestrictionGuard, AuthGuard } from '../auth/guards/auth.guard';
import {
  BadRequestErrorResponseEntity,
  InternalServerErrorResponseEntity,
  NotFoundResponseEntity,
} from '../core/core.entity';
import { UserEntity } from '../users/users.entity';
import { CrushesService } from './crushes.service';

@Controller('crushes')
@ApiTags('crushes')
export class CrushesController {
  constructor(private readonly crushesService: CrushesService) {}

  @Get()
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "Get user's crushes" })
  @ApiOkResponse({
    isArray: true,
    type: [UserEntity],
    description: 'Crushes retrieved successfully',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async getCrushes(@Req() { user }: Request) {
    return this.crushesService.getCrushes(user.id);
  }

  @Post(':crushId')
  @UseGuards(AuthGuard, AccessRestrictionGuard)
  @ApiOperation({ summary: 'Add crush' })
  @ApiOkResponse({
    isArray: true,
    schema: {
      example: {
        message: 'Crush added successfully',
      },
    },
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'User already added to crushes',
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'Crush not found',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async addCrush(@Req() { user }: Request, @Param('crushId') crushId: string) {
    return this.crushesService.addCrush(user.id, crushId);
  }

  @Delete(':crushId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard, AccessRestrictionGuard)
  @ApiOperation({ summary: 'Remove crush' })
  @ApiNoContentResponse({
    description: 'Crush removed successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Crush does not exist for this user',
  })
  @ApiNotFoundResponse({
    type: NotFoundResponseEntity,
    description: 'Crush not found',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async removeCrush(
    @Req() { user }: Request,
    @Param('crushId') crushId: string,
  ) {
    return this.crushesService.removeCrush(user.id, crushId);
  }
}
