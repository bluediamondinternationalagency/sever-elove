import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { NotificationType } from './notifications.service';

export class SendNotificationDto {
  @ApiProperty({
    description: 'The ID of the recipient of the notification',
    example: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
  })
  @IsNotEmpty()
  @IsString()
  recipientId: string;

  @ApiProperty({
    description: 'The message of the notification',
    example: "You've received a new message",
  })
  @IsOptional()
  @IsString()
  message?: string;

  @ApiProperty({
    description: 'Extra data relevant to the notification type',
    example: {
      type: NotificationType.SENT_GESTURE,
      recipientId: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
    },
  })
  @IsOptional()
  data?: Record<string, string>;

  @ApiProperty({
    description: 'The type of the notification',
    example: NotificationType.SENT_GESTURE,
    enum: NotificationType,
  })
  @IsOptional()
  @IsIn(Object.values(NotificationType))
  type?: NotificationType;
}
