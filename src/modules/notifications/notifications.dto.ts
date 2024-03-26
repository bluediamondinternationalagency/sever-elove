import { NotificationType } from '@prisma/client';
import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class SendNotificationDto {
  @IsNotEmpty()
  @IsString()
  recipientId: string;

  @IsOptional()
  @IsString()
  message?: string;

  @IsOptional()
  data?: Record<string, string>;

  @IsOptional()
  @IsIn(Object.values(NotificationType))
  type?: NotificationType;
}
