import { Injectable } from '@nestjs/common';
import { SeaMailerClient } from 'seamailer-nodejs';
import seamailer from 'src/lib/seamailer';

@Injectable()
export class EmailService {
  private readonly seamailer: SeaMailerClient;

  constructor() {
    this.seamailer = seamailer();
  }

  async sendEmail({
    subject,
    recipient,
    message,
    templateId,
    variables,
    htmlPart,
  }: {
    subject: string;
    recipient: string;
    message?: string;
    templateId?: number;
    variables?: Record<string, string>;
    htmlPart?: string;
  }) {
    // TODO: Use events to delegate sending of an email for efficiency

    await this.seamailer.sendMail({
      from: {
        email: 'readyy4marriage@gmail.com',
        name: 'R4M',
      },
      to: [{ email: recipient }],
      textPart: message,
      subject,
      htmlPart,
      templateId,
      variables,
    });
  }

  async sendBulkEmail({
    subject,
    recipients,
    message,
    templateId,
    variables,
  }: {
    subject: string;
    recipients: string[];
    message?: string;
    templateId?: number;
    variables?: Record<string, string>;
  }) {
    await this.seamailer.sendMail({
      from: {
        email: 'readyy4marriage@gmail.com',
        name: 'R4M',
      },
      to: recipients.map((recipient) => ({ email: recipient })),
      textPart: message,
      subject,
      templateId,
      variables,
    });
  }
}
