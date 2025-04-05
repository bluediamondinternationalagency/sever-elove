import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { isNotEmpty } from 'class-validator';
import { Request } from 'express';
import constants from 'src/utils/constants';
import { AllowedRoles } from '../auth/decorators/auth.decorator';
import { AuthGuard } from '../auth/guards/auth.guard';
import {
  BadRequestErrorResponseEntity,
  InternalServerErrorResponseEntity,
} from '../core/core.entity';
import {
  SuspendUserDto,
  UpdateAdvancedDetailsDto,
  UpdateBasicDetailsDto,
  UpdateRecommendationFilterDto,
} from './users.dto';
import { UserEntity } from './users.entity';
import { UsersService } from './users.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('')
  @UseGuards(AuthGuard)
  @AllowedRoles('SUPERADMIN')
  @ApiOperation({
    summary: 'Get users',
  })
  @ApiOkResponse({
    type: [UserEntity],
    description: 'Paginated users',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid parameter provided',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  getUsers(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.usersService.getUsers(
      Number(page) || constants.DEFAULT_PAGINATION_PAGE,
      Number(limit) || constants.DEFAULT_PAGINATION_LIMIT,
    );
  }

  @Get('count')
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.ADMIN, Role.SUPERADMIN)
  @ApiOperation({
    summary: 'Get user count',
  })
  @ApiOkResponse({
    schema: {
      example: { total: 10, male: 5, female: 5 },
    },
    description: 'Total number of users, and gender distribution',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  getUserCount() {
    return this.usersService.getUserCount();
  }

  @Get('id/:id')
  @ApiOperation({
    summary: 'Get user details',
  })
  @ApiOkResponse({
    type: UserEntity,
    description: 'User retrieved successfully',
  })
  @ApiNotFoundResponse({
    type: BadRequestErrorResponseEntity,
    description: 'User not found',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async getUser(@Param('id') id: string) {
    const user = await this.usersService.getUser(id);

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  @Get('/filter')
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Get user recommendation filter',
  })
  @ApiOkResponse({
    type: UserEntity,
    description: 'User retrieved successfully',
  })
  @ApiNotFoundResponse({
    type: BadRequestErrorResponseEntity,
    description: 'User not found',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async getUserRecommendationFilter(@Req() req: Request) {
    return this.usersService.getUserRecommendationFilter(req.user.id);
  }

  @Get('search')
  @ApiOperation({
    summary: 'Search users by name',
  })
  @ApiOkResponse({
    type: [UserEntity],
    description: 'Users matching the search query',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  searchUsers(
    @Query('query') query: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    if (!isNotEmpty(query)) throw new NotFoundException('Query is required');

    return this.usersService.searchUsers(
      query,
      Number(page) || constants.DEFAULT_PAGINATION_PAGE,
      Number(limit) || constants.DEFAULT_PAGINATION_LIMIT,
    );
  }

  @Patch('/filter')
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Update user recommendation filter',
  })
  @ApiOkResponse({
    type: UserEntity,
    description: 'User recommendation filter updated successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid parameter provided',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  updateRecommendationFilter(
    @Body() dto: UpdateRecommendationFilterDto,
    @Req() req: Request,
  ) {
    return this.usersService.updateRecommendationFilter(req.user.id, dto);
  }

  @Patch('/basic')
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Update user basic details',
  })
  @ApiOkResponse({
    type: UserEntity,
    description: 'User updated successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid parameter provided',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  updateBasicDetails(@Body() dto: UpdateBasicDetailsDto, @Req() req: Request) {
    return this.usersService.updateBasicDetails(req.user.id, dto);
  }

  @Patch('/advanced')
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Update user advanced details',
  })
  @ApiOkResponse({
    type: UserEntity,
    description: 'User updated successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid parameter provided',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  updateAdvancedDetails(
    @Body() dto: UpdateAdvancedDetailsDto,
    @Req() rwq: Request,
  ) {
    return this.usersService.updateAdvancedDetails(rwq.user.id, dto);
  }

  @Post('delete-request')
  @ApiOperation({
    summary: 'Request account deletion',
  })
  @ApiOkResponse({
    schema: {
      example: {
        message: 'Deletion confirmation code sent to your email',
      },
    },
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid email provided',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  requestAccountDeletion(@Body('email') email: string) {
    return this.usersService.requestAccountDeletion(email);
  }

  @Post('confirm-deletion')
  @ApiOperation({
    summary: 'Confirm account deletion with OTP',
  })
  @ApiOkResponse({
    schema: {
      example: {
        message: 'Account deletion confirmed',
      },
    },
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid or expired OTP',
  })
  confirmAccountDeletion(
    @Body('email') email: string,
    @Body('otp') otp: string,
  ) {
    return this.usersService.confirmAccountDeletion(email, otp);
  }

  @Delete('delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete user account',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Deletion not confirmed',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  deleteUserAccount(@Body('email') email: string) {
    return this.usersService.deleteUser(email);
  }

  @Post(':id/block')
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Block user',
  })
  @ApiOkResponse({
    type: UserEntity,
    description: 'User blocked successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid parameter provided',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async blockUser(@Req() req: Request, @Param('id') userId: string) {
    return this.usersService.blockUser(req.user!.id, userId);
  }

  @Post(':id/unblock')
  @ApiOkResponse({
    type: UserEntity,
    description: 'User unblocked successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid parameter provided',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  async unblockUser(@Req() req: Request, @Param('id') userId: string) {
    return this.usersService.unblockUser(req.user!.id, userId);
  }

  @Post(':id/suspend')
  @UseGuards(AuthGuard)
  @AllowedRoles('ADMIN', 'MODERATOR')
  @ApiOperation({
    summary: 'Suspend a user',
  })
  @ApiResponse({
    status: 200,
    description: 'User suspended successfully',
    type: UserEntity,
  })
  async suspendUser(
    @Req() req: Request,
    @Param('id') userId: string,
    @Body() dto: SuspendUserDto,
  ) {
    return this.usersService.suspendUser(userId, req.user.id, dto);
  }

  @Post(':id/unsuspend')
  @UseGuards(AuthGuard)
  @AllowedRoles('ADMIN', 'MODERATOR')
  @ApiOperation({
    summary: 'Unsuspend a user',
  })
  @ApiResponse({
    status: 200,
    description: 'User unsuspended successfully',
    type: UserEntity,
  })
  async unsuspendUser(@Req() req: Request, @Param('id') userId: string) {
    return this.usersService.unsuspendUser(userId);
  }
}
