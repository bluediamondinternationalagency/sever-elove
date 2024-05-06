import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bull';

export type SendSmsDto = {
  phoneNumber: string;
  data: Record<string, any>;
  templateId: string;
};

@Injectable()
export class SmsService {
  constructor(@InjectQueue('sms') readonly smsQueue: Queue) {}

  async sendSms(dto: SendSmsDto) {
    await this.smsQueue.add('sendSms', { dto });
  }
}
