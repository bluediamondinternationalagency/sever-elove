import { ApiProperty } from '@nestjs/swagger';
import { IsEmpty, IsIn, IsNotEmpty, IsNumber } from 'class-validator';

// Available rose packs and their corresponding prices
export const RosePacks = [
  {
    numOfRoses: 1,
    price: 50,
  },
  {
    numOfRoses: 5,
    price: 100,
  },
  {
    numOfRoses: 10,
    price: 200,
  },
  {
    numOfRoses: 150,
    price: 350,
  },
  {
    numOfRoses: 250,
    price: 500,
  },
  {
    numOfRoses: 500,
    price: 1000,
  },
];

export type RosePacks = (typeof RosePacks)[keyof typeof RosePacks];

export class PurchaseRosesDto {
  @IsEmpty()
  userId: string;

  @ApiProperty({
    description: 'The number of roses to purchase',
    example: 1,
    enum: RosePacks.map((pack) => pack.numOfRoses),
  })
  @IsNotEmpty()
  @IsNumber()
  @IsIn(RosePacks.map((pack) => pack.numOfRoses))
  pack: number;

  @ApiProperty({
    description: 'The Flutterwave ID of the transaction',
    example: 5216826,
  })
  @IsNotEmpty()
  @IsNumber()
  transactionId: number;
}
