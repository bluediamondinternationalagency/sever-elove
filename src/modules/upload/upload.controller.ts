import {
  Controller,
  Delete,
  Param,
  Post,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UploadService } from './upload.service';

@ApiTags('upload')
@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('images')
  @ApiOperation({ summary: 'Upload multiple images' })
  @UseInterceptors(FilesInterceptor('images'))
  uploadImages(@UploadedFiles() images: Array<Express.Multer.File>) {
    return this.uploadService.uploadImages(images);
  }

  @Post('image')
  @ApiOperation({ summary: 'Upload single image' })
  @UseInterceptors(FileInterceptor('image'))
  uploadImage(@UploadedFile() image: Express.Multer.File) {
    return this.uploadService.uploadImage(image);
  }

  @Delete('image/:public_id')
  @ApiOperation({ summary: 'Delete image by its public id' })
  deleteImage(@Param('public_id') id: string) {
    return this.uploadService.deleteImage(id);
  }
}
