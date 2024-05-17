import { Injectable } from '@nestjs/common';
import { flutterwave } from 'src/lib/flutterwave';

@Injectable()
export class FinancesService {
  async verifyTransaction({
    transactionId,
    amount,
  }: {
    transactionId: string;
    amount: number;
  }) {
    try {
      const response = await flutterwave.Transaction.verify({
        id: transactionId,
      });
      if (
        response.data.status === 'successful' &&
        response.data.amount === amount &&
        response.data.currency === 'NGN'
      )
        return true;

      return false;
    } catch (err) {
      return false;
    }
  }
}
