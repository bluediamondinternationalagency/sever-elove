import { Injectable } from '@nestjs/common';
import { CourierClient } from '@trycourier/courier';

@Injectable()
export class SmsService {
  private readonly courier: CourierClient;

  constructor() {
    this.courier = new CourierClient({
      authorizationToken: process.env.COURIER_API_KEY,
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
