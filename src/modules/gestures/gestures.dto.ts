import { GestureType } from '@prisma/client';
import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export class SendGestureDto {
  @IsNotEmpty()
  @IsString()
  recipientId: string;

  @IsNotEmpty()
  @IsString()
  @IsIn(Object.values(GestureType))
  type: GestureType;
}
