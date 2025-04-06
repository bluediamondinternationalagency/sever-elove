import { ApiProperty } from '@nestjs/swagger';
import { ReportEntityType, ReportReason, ReportStatus } from '@prisma/client';
import {
  IsEmpty,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateReportDto {
  @ApiProperty({ readOnly: true })
  @IsEmpty()
  reporterId: string;

  @ApiProperty({
    description: 'ID of the user being reported',
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  @IsNotEmpty()
  @IsString()
  reportedId: string;

  @ApiProperty({
    enum: ReportEntityType,
    description: 'Type of entity being reported',
    example: ReportEntityType.PROFILE,
  })
  @IsNotEmpty()
  @IsString()
  @IsEnum(ReportEntityType)
  entityType: ReportEntityType;

  @ApiProperty({
    description: 'ID of the entity being reported',
    example: 'ck2d44c5e0v730752c2r3bq0i',
  })
  @IsNotEmpty()
  @IsString()
  entityId: string;

  @ApiProperty({
    enum: ReportReason,
    description: 'Reason for reporting',
    example: ReportReason.HARASSMENT,
  })
  @IsNotEmpty()
  @IsString()
  @IsEnum(ReportReason)
  reason: ReportReason;

  @ApiProperty({
    description: 'Additional details about the report',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateReportStatusDto {
  @ApiProperty({
    enum: ReportStatus,
    description: 'New status for the report',
    example: ReportStatus.RESOLVED,
  })
  @IsNotEmpty()
  @IsString()
  @IsEnum(ReportStatus)
  status: ReportStatus;
}
