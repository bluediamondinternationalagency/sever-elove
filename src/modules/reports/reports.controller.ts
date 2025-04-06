import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ReportStatus } from '@prisma/client';
import { Request } from 'express';
import { AllowedRoles } from '../auth/decorators/auth.decorator';
import { AuthGuard } from '../auth/guards/auth.guard';
import { ReportEntity } from './reports.entity';
import { CreateReportDto, UpdateReportStatusDto } from './reports.dto';
import { ReportsService } from './reports.service';

@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @ApiOperation({ summary: 'Get report by ID' })
  @ApiParam({ name: 'id', description: 'Report ID' })
  @ApiResponse({
    status: 200,
    description: 'Report details retrieved successfully',
    type: ReportEntity,
  })
  @UseGuards(AuthGuard)
  @AllowedRoles('ADMIN', 'MODERATOR')
  @Get(':id')
  async getReportById(@Param('id') id: string) {
    return this.reportsService.getReportById(id);
  }

  @ApiOperation({ summary: 'Get reports submitted by current user' })
  @ApiResponse({
    status: 200,
    description: 'User reports retrieved successfully',
    type: [ReportEntity],
  })
  @UseGuards(AuthGuard)
  @Get('my-reports')
  async getMyReports(@Req() req: Request) {
    return this.reportsService.getUserReports(req.user.id);
  }

  @ApiOperation({ summary: 'Get all reports (paginated)' })
  @ApiQuery({ name: 'page', description: 'Page number', required: false })
  @ApiQuery({ name: 'limit', description: 'Items per page', required: false })
  @ApiResponse({
    status: 200,
    description: 'Reports retrieved successfully',
    schema: {
      properties: {
        reports: {
          type: 'array',
          items: { $ref: '#/components/schemas/ReportEntity' },
        },
        total: { type: 'number' },
      },
    },
  })
  @UseGuards(AuthGuard)
  @AllowedRoles('ADMIN', 'MODERATOR')
  @Get()
  async getAllReports(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.reportsService.getAllReports(
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @ApiOperation({ summary: 'Get reports by status' })
  @ApiParam({ name: 'status', enum: ReportStatus })
  @ApiQuery({ name: 'page', description: 'Page number', required: false })
  @ApiQuery({ name: 'limit', description: 'Items per page', required: false })
  @ApiResponse({
    status: 200,
    description: 'Reports retrieved successfully',
    schema: {
      properties: {
        reports: {
          type: 'array',
          items: { $ref: '#/components/schemas/ReportEntity' },
        },
        total: { type: 'number' },
      },
    },
  })
  @UseGuards(AuthGuard)
  @AllowedRoles('ADMIN', 'MODERATOR')
  @Get('status/:status')
  async getReportsByStatus(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Param('status', new ValidationPipe({ transform: true }))
    status: ReportStatus,
  ) {
    return this.reportsService.getReportsByStatus(
      status,
      parseInt(page, 10),
      parseInt(limit, 10),
    );
  }

  @ApiOperation({ summary: 'Create a new report' })
  @ApiResponse({
    status: 201,
    description: 'Report created successfully',
    type: ReportEntity,
  })
  @UseGuards(AuthGuard)
  @AllowedRoles('USER')
  @Post()
  async createReport(
    @Req() req: Request,
    @Body()
    dto: CreateReportDto,
  ) {
    const reporterId = req.user.id;

    return this.reportsService.createReport({ reporterId, ...dto });
  }

  @ApiOperation({ summary: 'Update report status' })
  @ApiParam({ name: 'id', description: 'Report ID' })
  @ApiResponse({
    status: 200,
    description: 'Report status updated successfully',
    type: ReportEntity,
  })
  @UseGuards(AuthGuard)
  @AllowedRoles('ADMIN', 'MODERATOR')
  @Patch(':id/status')
  async updateReportStatus(
    @Req() req: Request,
    @Param('id') id: string,
    @Body() dto: UpdateReportStatusDto,
  ) {
    return this.reportsService.updateReportStatus(id, req.user.id, dto.status);
  }
}
