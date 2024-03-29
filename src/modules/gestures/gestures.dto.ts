import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsString } from 'class-validator';
import { GestureType } from './gestures.service';

export class SendGestureDto {
  @ApiProperty({
    description: 'Recipient id',
    example: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
  })
  @IsNotEmpty()
  @IsString()
  recipientId: string;

  @ApiProperty({
    description: 'Gesture type',
    example: Object.values(GestureType)[0],
    enum: GestureType,
  })
  @IsNotEmpty()
  @IsString()
  @IsIn(Object.values(GestureType))
  type: GestureType;
}
