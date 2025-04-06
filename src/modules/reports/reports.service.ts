import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Report, ReportEntityType, ReportStatus } from '@prisma/client';
import { ChatService } from '../chat/chat.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReportDto } from './reports.dto';

@Injectable()
export class ReportsService {
  constructor(
    private prisma: PrismaService,
    private chatService: ChatService,
  ) {}

  async getReportById(id: string): Promise<Report> {
    const report = await this.prisma.report.findUnique({
      where: { id },
      include: {
        reporter: true,
        reported: true,
        resolvedBy: true,
      },
    });

    if (!report) {
      throw new NotFoundException(`Report with ID ${id} not found`);
    }

    return report;
  }

  async getUserReports(userId: string): Promise<Report[]> {
    return this.prisma.report.findMany({
      where: { reporterId: userId },
      include: {
        reported: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAllReports(
    page = 1,
    limit = 20,
  ): Promise<{ reports: Report[]; total: number }> {
    const skip = (page - 1) * limit;

    const [reports, total] = await Promise.all([
      this.prisma.report.findMany({
        include: {
          reporter: true,
          reported: true,
        },
        orderBy: { createdAt: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.report.count(),
    ]);

    return { reports, total };
  }

  async getReportsByStatus(
    status: ReportStatus,
    page = 1,
    limit = 20,
  ): Promise<{ reports: Report[]; total: number }> {
    const skip = (page - 1) * limit;

    const [reports, total] = await Promise.all([
      this.prisma.report.findMany({
        where: { status },
        include: {
          reporter: true,
          reported: true,
        },
        orderBy: { createdAt: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.report.count({
        where: { status },
      }),
    ]);

    return { reports, total };
  }

  async createReport({
    reporterId,
    reportedId,
    entityType,
    entityId,
    reason,
    description,
  }: CreateReportDto): Promise<Report> {
    // Check if the reporter exists
    const reporter = await this.prisma.user.findUnique({
      where: { id: reporterId },
    });

    if (!reporter) {
      throw new NotFoundException('Reporter user not found');
    }

    // Check if the reported user exists
    const reported = await this.prisma.user.findUnique({
      where: { id: reportedId },
    });

    if (!reported) {
      throw new NotFoundException('Reported user not found');
    }

    // Check if the entity exists based on entityType
    const entityExists = await this.verifyEntityExists(entityType, entityId);

    if (!entityExists) {
      throw new NotFoundException(
        `${entityType} with ID ${entityId} not found`,
      );
    }

    // Check if a similar report already exists
    const existingReport = await this.prisma.report.findFirst({
      where: {
        reporterId,
        reportedId,
        entityType,
        entityId,
        status: { in: [ReportStatus.PENDING, ReportStatus.REVIEWED] },
      },
    });

    if (existingReport) {
      throw new BadRequestException('A similar report already exists');
    }

    return this.prisma.report.create({
      data: {
        reporterId,
        reportedId,
        entityType,
        entityId,
        reason,
        description,
      },
    });
  }

  private async verifyEntityExists(
    entityType: ReportEntityType,
    entityId: string,
  ): Promise<boolean> {
    try {
      switch (entityType) {
        case ReportEntityType.CHAT:
          const chat = await this.chatService.getChatById(entityId);
          return !!chat;

        case ReportEntityType.QUESTION:
          const post = await this.prisma.question.findUnique({
            where: { id: entityId },
          });
          return !!post;

        case ReportEntityType.ANSWER:
          const comment = await this.prisma.answer.findUnique({
            where: { id: entityId },
          });
          return !!comment;

        case ReportEntityType.PROFILE:
          // For profile reports, entityId is userId
          const user = await this.prisma.user.findUnique({
            where: { id: entityId },
          });
          return !!user;

        default:
          return false;
      }
    } catch (error) {
      return false;
    }
  }

  async updateReportStatus(
    reportId: string,
    adminId: string,
    status: ReportStatus,
  ): Promise<Report> {
    try {
      if (status === ReportStatus.PENDING) {
        throw new BadRequestException('Cannot update report to PENDING');
      }
      const report = await this.prisma.report.findUnique({
        where: { id: reportId },
      });
      if (!report) {
        throw new NotFoundException('Report not found');
      }
      if (
        report.status === ReportStatus.RESOLVED ||
        report.status === ReportStatus.DISMISSED
      ) {
        throw new BadRequestException(`Report already ${report.status}`);
      }

      return await this.prisma.report.update({
        where: {
          id: reportId,
        },
        data: {
          status,
          version: { increment: 1 },
          ...[
            status === ReportStatus.RESOLVED ||
            status === ReportStatus.DISMISSED
              ? {
                  resolvedById: adminId,
                  resolvedAt: new Date(),
                }
              : {
                  reviewedById: adminId,
                  reviewedAt: new Date(),
                },
          ],
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new BadRequestException('Report not found');
        }
      }
      throw error;
    }
  }
}
