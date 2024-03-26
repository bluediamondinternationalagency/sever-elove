import {
  Controller,
  Delete,
  FileTypeValidator,
  HttpCode,
  HttpStatus,
  Param,
  ParseFilePipe,
  Post,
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
        id: 'image.jpeg',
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
        1: {
          public_url: 'https://res.cloudinary.com/.../image.jpeg',
          id: 'image.jpeg',
        },
        2: {
          public_url: 'https://res.cloudinary.com/.../image.png',
          id: 'image.png',
        },
        3: {
          public_url: 'https://res.cloudinary.com/.../image.svg',
          id: 'image.svg',
        },
      },
    },
    description: 'Images uploaded successfully',
  })
  @ApiBadRequestResponse({
    type: BadRequestErrorResponseEntity,
    description: 'Images not provided or invalid images provided',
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
        id: 'audio09.wav',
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

  @Delete('/:folderName/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a resource by its id' })
  @ApiNoContentResponse({
    description: 'Resource deleted successfully',
  })
  deleteImage(@Param() id: { folderName: string; id: string }) {
    return this.uploadService.delete(Object.values(id).join('/'));
  }
}
