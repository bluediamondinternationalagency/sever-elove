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

  async sendOtp(phoneNumber: string, otp: string) {
    return await this.courier.send({
      message: {
        to: {
          phone_number: phoneNumber,
        },
        template: '1R1NH86XCV4A8HPF87B3ARE5XVDM',
        data: {
          otp,
        },
      },
    });
  }

  async sendMessage(phoneNumber: string, message: string) {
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
        data: {
          message: message,
        },
        content: {
          title: 'R4M',
          body: message,
        },
      },
    });
  }
}
