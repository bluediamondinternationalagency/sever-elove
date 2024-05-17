import { Module } from '@nestjs/common';
import { FinancesService } from './finances.service';

@Module({
  providers: [FinancesService],
})
export class FinancesModule {}
