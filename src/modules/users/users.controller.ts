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
import { NotAccessRestricted } from '../auth/auth.decorator';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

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
}
