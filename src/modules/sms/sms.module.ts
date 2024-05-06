import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { SmsProcessor } from './sms.processor';
import { SmsService } from './sms.service';

@Module({
  providers: [SmsService, SmsProcessor],
  exports: [SmsService],
  imports: [
    BullModule.registerQueue({
      name: 'sms',
      defaultJobOptions: {
        removeOnComplete: true,
      },
    }),
  ],
})
export class SmsModule {}
