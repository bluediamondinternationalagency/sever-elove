import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getFlutterwaveClient } from 'src/lib/flutterwave';

@Injectable()
export class FinancesService {
  private readonly flutterwave: any;

  constructor(private readonly configService: ConfigService) {
    this.flutterwave = getFlutterwaveClient(
      this.configService.getOrThrow('FLW_PUBLIC_KEY'),
      this.configService.getOrThrow('FLW_SECRET_KEY'),
    );
  }
  async verifyTransaction({
    transactionId,
    amount,
  }: {
    transactionId: number;
    amount: number;
  }) {
    const response = await this.flutterwave.Transaction.verify({
      id: transactionId,
    }).catch((err) => {
      console.error('Error verifying transaction:', err);
      throw new InternalServerErrorException(
        'Unable to verify transaction at this time. Please try again later.',
      );
    });

    if (response.data.status !== 'successful')
      throw new BadRequestException('Transaction was not successful');
    if (response.data.currency !== 'NGN')
      throw new BadRequestException('Invalid currency');
    if (response.data.amount !== amount)
      throw new BadRequestException('Invalid amount');
  }
}
