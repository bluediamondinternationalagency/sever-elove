import { ApiProperty } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { NotificationType } from './notifications.service';

export class NotificationEntity {
  @ApiProperty({
    type: String,
    example: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
    description: 'The ID of the notification',
  })
  id: string;

  @ApiProperty({
    type: String,
    example: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
    description: 'The ID of the recipient of the notification',
  })
  recipientId: string;

  @ApiProperty({
    type: String,
    example: {
      type: NotificationType.SENT_GESTURE,
      recipientId: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
    },
    description: 'Extra data relevant to the notification type',
  })
  data: Prisma.JsonValue;

  @ApiProperty({
    type: String,
    example: "You've received a new message",
    description: 'The message of the notification',
  })
  message: string;

  @ApiProperty({
    type: Boolean,
    example: true,
    description: 'Whether the notification has been viewed',
  })
  viewed: boolean;

  @ApiProperty({
    type: String,
    example: NotificationType.SENT_GESTURE,
    enum: NotificationType,
    description: 'The type of the notification',
  })
  type: NotificationType;
}
