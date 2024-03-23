import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import constants from 'src/utils/constants';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';

@Module({
  providers: [UploadService],
  controllers: [UploadController],
  imports: [
    MulterModule.register({
      dest: `./${constants.UPLOAD_PATH}`,
    }),
  ],
})
export class UploadModule {}
