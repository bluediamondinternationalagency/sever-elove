import {
  Body,
  Controller,
  Delete,
  Get,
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
import { Request } from 'express';
import { NotAccessRestricted } from '../auth/auth.decorator';
import { AuthGuard } from '../auth/auth.guard';
import {
  BadRequestErrorResponseEntity,
  InternalServerErrorResponseEntity,
} from '../core/core.entity';
import {
  UpdatePrimaryDetailsDto,
  UpdateSecondaryDetailsDto,
} from './users.dto';
import { UserEntity } from './users.entity';
import { UsersService } from './users.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('')
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Get users',
  })
  @ApiOkResponse({
    type: UserEntity,
    isArray: true,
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

  @Get(':id')
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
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
  getUser(@Param('id') id: string) {
    return this.usersService.getUser(id);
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
    return this.usersService.updatePrimaryDetails(request.user.id, dto);
  }

  @Patch('/secondary')
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: "Update user's secondary details",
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
  updateSecondaryDetails(
    @Body() dto: UpdateSecondaryDetailsDto,
    @Req() request: Request,
  ) {
    return this.usersService.updateSecondaryDetails(request.user.id, dto);
  }

  @Delete(':id')
  @NotAccessRestricted()
  @UseGuards(AuthGuard)
  @ApiOperation({
    summary: 'Delete user',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  deleteUserAccount(@Param('id') id: string) {
    return this.usersService.deleteUser(id);
  }
}
