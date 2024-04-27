import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CourierClient } from '@trycourier/courier';

@Injectable()
export class SmsService {
  // TODO: Use events to delegate sending of an SMS for efficiency
  private readonly courier: CourierClient;

  constructor(private readonly configService: ConfigService) {
    this.courier = new CourierClient({
      authorizationToken: this.configService.getOrThrow('COURIER_API_KEY'),
    });
  }

  async sendSms({
    phoneNumber,
    data,
    templateId,
  }: {
    phoneNumber: string;
    data: Record<string, any>;
    templateId: string;
  }) {
    return await this.courier.send({
      message: {
        to: {
          phone_number: phoneNumber,
        },
        // providers: {
        //   'africastalking-sms': {
        //     override: {
        //       body: {
        //         from: '12345',
        //       },
        //     },
        //   },
        // },
        template: templateId,
        data,
      },
    });
  }
}
