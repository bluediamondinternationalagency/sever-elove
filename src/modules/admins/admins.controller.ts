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
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { AllowedRoles } from '../auth/decorators/auth.decorator';
import { AuthGuard } from '../auth/guards/auth.guard';
import { AdminLoginDto, CreateAdminDto } from './admins.dto';
import { AdminsService } from './admins.service';

// TODO: Complete documentation
@ApiTags('admins')
@Controller('admins')
export class AdminsController {
  constructor(private readonly adminsService: AdminsService) {}

  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login as admin' })
  login(@Body() dto: AdminLoginDto) {
    return this.adminsService.login(dto);
  }

  @Post('auth/refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  refreshToken(@Headers('x-refresh-token') refreshToken: string) {
    return this.adminsService.refreshToken(refreshToken);
  }

  @Get()
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.SUPERADMIN)
  @ApiOperation({ summary: 'Get all admins' })
  getAdmins() {
    return this.adminsService.getAdmins();
  }

  @Post()
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.SUPERADMIN)
  @ApiOperation({ summary: 'Create new admin' })
  createAdmin(@Body() dto: CreateAdminDto) {
    return this.adminsService.createAdmin(dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard)
  @AllowedRoles(Role.SUPERADMIN)
  @ApiOperation({ summary: 'Delete admin' })
  deleteAdmin(@Param('id') id: string) {
    return this.adminsService.deleteAdmin(id);
  }
}
