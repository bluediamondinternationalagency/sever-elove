import { Process, Processor } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CourierClient } from '@trycourier/courier';
import { Job } from 'bull';
import { BaseProcessor } from '../core/base.processor';
import { SendSmsDto } from './sms.service';

@Injectable()
@Processor('sms')
export class SmsProcessor extends BaseProcessor {
  private readonly courier: CourierClient;

  constructor(private readonly configService: ConfigService) {
    super();

    this.courier = new CourierClient({
      authorizationToken: this.configService.getOrThrow('COURIER_API_KEY'),
    });
  }

  @Process('sendSms')
  async sendSms(job: Job<{ dto: SendSmsDto }>) {
    const { dto } = job.data;

    const action = async () => {
      await this.courier.send({
        message: {
          to: {
            phone_number: dto.phoneNumber,
          },
          // TODO: Update shortcode when request has been accepted
          // providers: {
          //   'africastalking-sms': {
          //     override: {
          //       body: {
          //         from: '12345',
          //       },
          //     },
          //   },
          // },
          template: dto.templateId,
          data: dto.data,
        },
      });
    };

    return this.retryAsyncAction<void>(action, 5000, 5000, 'sending sms');
  }
}
