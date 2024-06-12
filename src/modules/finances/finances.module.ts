import { Module } from '@nestjs/common';
import { FinancesService } from './finances.service';

@Module({
  exports: [FinancesService],
  providers: [FinancesService],
})
export class FinancesModule {}
