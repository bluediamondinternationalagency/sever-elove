import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
    description: 'The title of the notification',
    example: "You've received a new message",
  })
  @IsOptional()
  @IsString()
  title: string;

  @ApiPropertyOptional({
    description: 'The body of the notification',
    example: 'Description of notification',
  })
  @IsOptional()
  @IsString()
  body?: string;

  @ApiPropertyOptional({
    description: 'Extra data relevant to the notification type',
    example: {
      type: NotificationType.SENT_GESTURE,
      recipientId: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
    },
  })
  @IsOptional()
  data?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'The type of the notification',
    example: NotificationType.SENT_GESTURE,
    enum: NotificationType,
  })
  @IsOptional()
  @IsIn(Object.values(NotificationType))
  type?: NotificationType;
}

export class BroadcastNotificationDto {
  @ApiProperty({
    description: 'The title of the notification',
    example: "You've received a new message",
  })
  @IsOptional()
  @IsString()
  title: string;

  @ApiProperty({
    description: 'The body of the notification',
    example: 'Description of notification',
  })
  @IsNotEmpty()
  @IsString()
  body: string;
}
