import { ApiProperty } from '@nestjs/swagger';

export class MatchEntity {
  @ApiProperty({
    type: String,
    example: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
  })
  id: string;

  @ApiProperty({
    type: String,
    example: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
  })
  initiatorId: string;

  @ApiProperty({
    type: String,
    example: 'eyJyZWZlcnJlciI6Imh0dHBzOi8vY2xvdWRpbmFyeS5jb20v',
  })
  matchId: string;

  @ApiProperty({
    type: Date,
    example: new Date(),
  })
  createdAt: Date;

  @ApiProperty({
    type: Date,
    example: new Date(),
  })
  updatedAt: Date;
}
