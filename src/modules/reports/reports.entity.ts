import { ApiProperty } from '@nestjs/swagger';
import { ReportEntityType, ReportReason, ReportStatus } from '@prisma/client';
import { AdminEntity } from '../admins/admins.entity';
import { UserEntity } from '../users/users.entity';

export class ReportEntity {
  @ApiProperty({ example: 'ck2d44c5e0v730752c2r3bq0i' })
  id: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty({ example: 'ck2d44c5e0v730752c2r3bq0i' })
  reporterId: string;

  @ApiProperty({ type: () => UserEntity })
  reporter: UserEntity;

  @ApiProperty({ example: 'ck2d44c5e0v730752c2r3bq0i' })
  reportedId: string;

  @ApiProperty({ type: () => UserEntity })
  reported: UserEntity;

  @ApiProperty({ enum: ReportEntityType })
  entityType: ReportEntityType;

  @ApiProperty({ example: 'ck2d44c5e0v730752c2r3bq0i' })
  entityId: string;

  @ApiProperty({ enum: ReportReason })
  reason: ReportReason;

  @ApiProperty({ required: false })
  description?: string;

  @ApiProperty({ enum: ReportStatus, default: ReportStatus.PENDING })
  status: ReportStatus;

  @ApiProperty({ required: false })
  reviewedById?: string;

  @ApiProperty({ type: () => AdminEntity, required: false })
  reviewedBy?: AdminEntity;

  @ApiProperty({ required: false })
  reviewedAt?: Date;

  @ApiProperty({ required: false })
  resolvedById?: string;

  @ApiProperty({ type: () => AdminEntity, required: false })
  resolvedBy?: AdminEntity;

  @ApiProperty({ required: false })
  resolvedAt?: Date;

  @ApiProperty({ default: 0 })
  version: number;
}
