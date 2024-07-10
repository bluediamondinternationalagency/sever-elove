import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { AuthResponseEntity, AuthTokensEntity } from '../auth/auth.entity';
import { AllowedRoles } from '../auth/decorators/auth.decorator';
import { AuthGuard } from '../auth/guards/auth.guard';
import { AdminLoginDto, CreateAdminDto } from './admins.dto';
import { AdminsEntity } from './admins.entity';
import { AdminsService } from './admins.service';

// TODO: Complete documentation
@ApiTags('admins')
@Controller('admins')
export class AdminsController {
  constructor(private readonly adminsService: AdminsService) {}

  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login as admin' })
  @ApiOkResponse({ description: 'Login successful', type: AuthResponseEntity })
  @ApiBadRequestResponse({ description: 'Invalid credentials' })
  login(@Body() dto: AdminLoginDto) {
    return this.adminsService.login(dto);
  }

  @Post('auth/refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiOkResponse({
    description: 'Token refreshed successfully',
    type: AuthTokensEntity,
  })
  @ApiBadRequestResponse({ description: 'Invalid refresh token' })
  refreshToken(@Headers('x-refresh-token') refreshToken: string) {
    return this.adminsService.refreshToken(refreshToken);
  }

  @Get()
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.SUPERADMIN)
  @ApiOperation({ summary: 'Get all admins' })
  @ApiOkResponse({
    description: 'Admins retrieved successfully',
    type: [AdminsEntity],
  })
  getAdmins() {
    return this.adminsService.getAdmins();
  }

  @Post()
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.SUPERADMIN)
  @ApiOperation({ summary: 'Create new admin' })
  @ApiOkResponse({
    description: 'Admin created successfully',
    type: AdminsEntity,
  })
  @ApiBadRequestResponse({ description: 'Invalid refresh token' })
  createAdmin(@Body() dto: CreateAdminDto) {
    return this.adminsService.createAdmin(dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.SUPERADMIN)
  @ApiOperation({ summary: 'Delete admin' })
  @ApiNoContentResponse({ description: 'Admin deleted successfully' })
  @ApiNotFoundResponse({ description: 'Admin not found' })
  deleteAdmin(@Param('id') id: string) {
    return this.adminsService.deleteAdmin(id);
  }
}
