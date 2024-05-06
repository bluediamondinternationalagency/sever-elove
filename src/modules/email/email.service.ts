import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bull';

export type SendEmailDto = {
  subject: string;
  recipient: string;
  message?: string;
  templateId?: number;
  variables?: Record<string, string>;
  htmlPart?: string;
};

export type SendBulkEmailDto = {
  subject: string;
  recipients: string[];
  message?: string;
  templateId?: number;
  variables?: Record<string, string>;
  htmlPart?: string;
};

@Injectable()
export class EmailService {
  constructor(@InjectQueue('email') readonly emailQueue: Queue) {}

  async sendEmail(dto: SendEmailDto) {
    await this.emailQueue.add('sendEmail', { dto });
  }

  async sendBulkEmail(dto: SendBulkEmailDto) {
    await this.emailQueue.add('sendBulkEmail', { dto });

    const { recipients, ...sendEmailDto } = dto;

    recipients.forEach((recipient) => {
      this.emailQueue.add('sendEmail', { dto: { ...sendEmailDto, recipient } });
    });
  }
}
