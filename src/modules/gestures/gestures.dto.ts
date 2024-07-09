import { ApiProperty } from '@nestjs/swagger';
import { IsEmpty, IsNotEmpty, IsString } from 'class-validator';
import { GestureType } from './gestures.service';

export class SendGestureWithoutMessageDto {
  @ApiProperty({
    description: 'Recipient id',
    example: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
  })
  @IsNotEmpty()
  @IsString()
  recipientId: string;

  @IsEmpty()
  type: GestureType;
}

export class SendGestureDto {
  @ApiProperty({
    description: 'Recipient id',
    example: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
  })
  @IsNotEmpty()
  @IsString()
  recipientId: string;

  @IsEmpty()
  type: GestureType;

  @ApiProperty({
    description: 'Optional message that can be sent with a rose',
    example: 'Hello, you look like fura',
  })
  @IsNotEmpty()
  @IsString()
  message?: string;
}
