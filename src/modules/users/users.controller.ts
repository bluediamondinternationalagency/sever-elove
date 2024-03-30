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
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { isNotEmpty } from 'class-validator';
import { Request } from 'express';
import { NotAccessRestricted } from '../auth/auth.decorator';
import { AuthGuard } from '../auth/auth.guard';
import {
  BadRequestErrorResponseEntity,
  InternalServerErrorResponseEntity,
} from '../core/core.entity';
import {
  UpdateAdvancedDetailsDto,
  UpdateBasicDetailsDto,
  UpdatePrimaryDetailsDto,
} from './users.dto';
import { UserEntity } from './users.entity';
import { UsersService } from './users.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('')
  @ApiOperation({
    summary: 'Get users',
  })
  @ApiOkResponse({
    type: [UserEntity],
    description: 'Users retrieved successfully',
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
    return this.usersService.getUsers(Number(page) || 1, Number(limit) || 10);
  }

  @Get('id/:id')
  @ApiOperation({
    summary: 'Get user details',
  })
  @ApiOkResponse({
    type: UserEntity,
    description: 'User retrieved successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Invalid parameter provided',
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
      Number(page) || 1,
      Number(limit) || 10,
    );
  }

  @Patch('')
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: "Update user's basic information",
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
  updatePrimaryDetails(
    @Body() dto: UpdatePrimaryDetailsDto,
    @Req() request: Request,
  ) {
    return this.usersService.updatePersonalInfo(request.user.id, dto);
  }

  @Patch('/basic')
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: "Update user's basic details",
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
  updateBasicDetails(
    @Body() dto: UpdateBasicDetailsDto,
    @Req() request: Request,
  ) {
    return this.usersService.updateBasicDetails(request.user.id, dto);
  }

  @Patch('/advanced')
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: "Update user's advanced details",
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
    @Req() request: Request,
  ) {
    return this.usersService.updateAdvancedDetails(request.user.id, dto);
  }

  @Delete('me')
  @HttpCode(HttpStatus.NO_CONTENT)
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Delete user',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  deleteUserAccount(@Req() req: Request) {
    return this.usersService.deleteUser(req.user.id);
  }
}
