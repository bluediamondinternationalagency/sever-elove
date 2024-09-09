import {
  Controller,
  Delete,
  FileTypeValidator,
  HttpCode,
  HttpStatus,
  ParseFilePipe,
  Post,
  Query,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiNoContentResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  BadRequestErrorResponseEntity,
  InternalServerErrorResponseEntity,
} from '../core/core.entity';
import { UploadService } from './upload.service';

@ApiTags('upload')
@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('image')
  @ApiOperation({ summary: 'Upload single image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    required: true,
    description: 'The image to be uploaded',
    type: File,
  })
  @ApiCreatedResponse({
    schema: {
      example: {
        public_url: 'https://res.cloudinary.com/.../image.jpeg',
      },
    },
    description: 'Image uploaded successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Image not provided or invalid image provided',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  @UseInterceptors(FileInterceptor('image'))
  uploadImage(
    @UploadedFile(
      new ParseFilePipe({
        validators: [new FileTypeValidator({ fileType: /image\// })],
        fileIsRequired: true,
      }),
    )
    image: Express.Multer.File,
  ) {
    return this.uploadService.uploadImage(image);
  }

  @Post('images')
  @ApiOperation({
    summary: 'Upload multiple images',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    isArray: true,
    required: true,
    description: 'An array of images to be uploaded',
    type: File,
  })
  @ApiCreatedResponse({
    schema: {
      type: 'object',
      example: {
        1: 'https://res.cloudinary.com/.../image1.jpeg',
        2: 'https://res.cloudinary.com/.../image2.jpeg',
        3: 'https://res.cloudinary.com/.../image3.jpeg',
      },
    },
    description: 'Images uploaded successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Images not provided or invalid image(s) provided',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  @UseInterceptors(FilesInterceptor('images'))
  uploadImages(
    @UploadedFiles(
      new ParseFilePipe({
        validators: [new FileTypeValidator({ fileType: /image\// })],
        fileIsRequired: true,
      }),
    )
    images: Array<Express.Multer.File>,
  ) {
    return this.uploadService.uploadImages(images);
  }

  @Post('video')
  @ApiOperation({ summary: 'Upload single video' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    required: true,
    description: 'The video to be uploaded',
    type: File,
  })
  @ApiCreatedResponse({
    schema: {
      example: {
        public_url: 'https://res.cloudinary.com/.../video.mp4',
      },
    },
    description: 'Video uploaded successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Video not provided or invalid video provided',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  @UseInterceptors(FileInterceptor('video'))
  uploadVideo(
    @UploadedFile(
      new ParseFilePipe({
        validators: [new FileTypeValidator({ fileType: /video\// })],
        fileIsRequired: true,
      }),
    )
    video: Express.Multer.File,
  ) {
    return this.uploadService.uploadVideo(video);
  }

  @Post('videos')
  @ApiOperation({
    summary: 'Upload multiple videos',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    isArray: true,
    required: true,
    description: 'An array of videos to be uploaded',
    type: File,
  })
  @ApiCreatedResponse({
    schema: {
      type: 'object',
      example: {
        1: 'https://res.cloudinary.com/.../video1.mp4',
        2: 'https://res.cloudinary.com/.../video2.mp4',
        3: 'https://res.cloudinary.com/.../video3.mp4',
      },
    },
    description: 'Videos uploaded successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Videos not provided or invalid videos provided',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  @UseInterceptors(FilesInterceptor('videos'))
  uploadVideos(
    @UploadedFiles(
      new ParseFilePipe({
        validators: [new FileTypeValidator({ fileType: /video\// })],
        fileIsRequired: true,
      }),
    )
    videos: Array<Express.Multer.File>,
  ) {
    return this.uploadService.uploadVideos(videos);
  }

  @Post('audio')
  @ApiOperation({ summary: 'Upload an audio file' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    required: true,
    description: 'The audio to be uploaded',
    type: File,
  })
  @ApiCreatedResponse({
    schema: {
      example: {
        public_url: 'https://res.cloudinary.com/.../audio.wav',
      },
    },
    description: 'Audio uploaded successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Audio not provided or invalid audio provided',
  })
  @ApiInternalServerErrorResponse({
    type: InternalServerErrorResponseEntity,
    description: 'Internal server error',
  })
  @UseInterceptors(FileInterceptor('audio'))
  uploadAudio(
    @UploadedFile(
      new ParseFilePipe({
        validators: [new FileTypeValidator({ fileType: /audio\// })],
        fileIsRequired: true,
      }),
    )
    audio: Express.Multer.File,
  ) {
    return this.uploadService.uploadAudio(audio);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a resource by its url' })
  @ApiNoContentResponse({
    description: 'Resource deleted successfully',
  })
  deleteImage(@Query('url') url: string) {
    return this.uploadService.delete(url);
  }
}
