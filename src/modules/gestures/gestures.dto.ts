import { IsIn, IsNotEmpty, IsString } from 'class-validator';
import { GestureType } from './gestures.service';

export class SendGestureDto {
  @IsNotEmpty()
  @IsString()
  recipientId: string;

  @IsNotEmpty()
  @IsString()
  @IsIn(Object.values(GestureType))
  type: GestureType;
}
