import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { ReportEntity } from '../reports/reports.entity';

export class AdminEntity {
  @ApiProperty({
    example: 'ck2d44c5e0v730752c2r3bq0i',
    description: 'Admin ID',
  })
  id: string;

  @ApiProperty({ example: 'John Doe', description: 'Admin name' })
  name: string;

  @ApiProperty({ example: 'johndoe@example.com', description: 'Admin email' })
  email: string;

  @ApiProperty({
    example: 'ADMIN',
    enum: [Role.ADMIN, Role.MODERATOR, Role.SUPERADMIN],
    description: 'Admin role',
  })
  role: Role;

  @ApiProperty({
    example: '2022-01-01T00:00:00.000Z',
    description: 'Admin created at',
  })
  createdAt: Date;

  @ApiProperty({
    example: '2022-01-01T00:00:00.000Z',
    description: 'Admin updated at',
  })
  updatedAt: Date;

  @ApiProperty({ type: () => [ReportEntity], required: false })
  reportsReviewed?: ReportEntity[];

  @ApiProperty({ type: () => [ReportEntity], required: false })
  reportsResolved?: ReportEntity[];
}
