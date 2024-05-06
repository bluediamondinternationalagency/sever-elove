import { Process, Processor } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { Job } from 'bull';
import { SeaMailerClient } from 'seamailer-nodejs';
import seamailer from 'src/lib/seamailer';
import { BaseProcessor } from '../core/base.processor';
import { SendEmailDto } from './email.service';

@Injectable()
@Processor('email')
export class EmailProcessor extends BaseProcessor {
  private readonly seamailer: SeaMailerClient;

  constructor() {
    super();
    this.seamailer = seamailer();
  }

  @Process('sendEmail')
  async sendEmail(job: Job<{ dto: SendEmailDto }>) {
    const { dto } = job.data;

    const action = async () => {
      await this.seamailer.sendMail({
        from: {
          email: 'readyy4marriage@gmail.com',
          name: 'R4M',
        },
        to: [{ email: dto.recipient }],
        textPart: dto.message,
        subject: dto.subject,
        htmlPart: dto.htmlPart,
        templateId: dto.templateId,
        variables: dto.variables,
      });
    };

    return this.retryAsyncAction<void>(action, 5000, 5000, 'sending email');
  }
}
