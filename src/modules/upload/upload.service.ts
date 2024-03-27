import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { unlink } from 'fs/promises';
import cloudinary from 'src/lib/cloudinary';
import constants from 'src/utils/constants';

@Injectable()
export class UploadService {
  // TODO: Save public url's with corresponding public ID in Redis

  async uploadImage(
    image: Express.Multer.File,
  ): Promise<{ public_url: string; id: string }> {
    if (!image) throw new BadRequestException('Image is required');

    if (!image.mimetype.includes('image'))
      throw new BadRequestException('Invalid image provided');

    const imagePath = `uploads/${Date.now()}_${image.filename}`;

    const uploadResult = await cloudinary.uploader.upload(image.path, {
      folder: constants.IMAGE_UPLOAD_PATH,
      filename_override: imagePath,
    });

    // delete image after upload
    await unlink(image.path).catch((err) => {
      console.log('Unable to delete image after upload', err);
    });

    return { public_url: uploadResult.secure_url, id: uploadResult.public_id };
  }

  async uploadImages(
    images: Express.Multer.File[],
  ): Promise<{ [index: number]: { public_url: string; id: string } }> {
    if (!images) throw new BadRequestException('Images not provided');

    const imagePromises = images.map(async (image) => {
      if (!image.mimetype.includes('image'))
        throw new BadRequestException('Invalid image provided');

      return this.uploadImage(image);
    });

    const results = await Promise.all(imagePromises);
    return results.reduce((acc, result, index) => {
      acc[index] = result;
      return acc;
    }, {});
  }

  async uploadAudio(audio: Express.Multer.File) {
    if (!audio) throw new BadRequestException('Audio is required');

    if (!audio.mimetype.includes('audio'))
      throw new BadRequestException('Invalid audio provided');

    const imagePath = `${constants.AUDIO_UPLOAD_PATH}/${Date.now()}_${audio.filename}`;

    const uploadResult = await cloudinary.uploader.upload(audio.path, {
      folder: constants.IMAGE_UPLOAD_PATH,
      filename_override: imagePath,
      resource_type: 'auto',
    });

    // delete audio after upload
    await unlink(audio.path).catch((err) => {
      console.log('Unable to delete audio after upload', err);
    });

    return {
      public_url: uploadResult.secure_url,
      id: uploadResult.public_id,
    };
  }

  async delete(public_id: string): Promise<any> {
    const response = await cloudinary.uploader.destroy(public_id, {
      invalidate: true,
    });
    if (response && response.result === 'not found') {
      throw new NotFoundException('Resource not found');
    }

    return response;
  }
}
