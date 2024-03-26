import { Body, Controller, Patch, Req, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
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

  @Patch('')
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
  @UseGuards(AuthGuard)
  updatePrimaryDetails(
    @Body() dto: UpdatePrimaryDetailsDto,
    @Req() request: Request,
  ) {
    return this.usersService.updatePrimaryDetails(request.user.id, dto);
  }

  @Patch('/secondary')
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
  @UseGuards(AuthGuard)
  updateSecondaryDetails(
    @Body() dto: UpdateSecondaryDetailsDto,
    @Req() request: Request,
  ) {
    return this.usersService.updateSecondaryDetails(request.user.id, dto);
  }
}
