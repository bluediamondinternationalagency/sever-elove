import { BadRequestException, Injectable } from '@nestjs/common';
import cloudinary from 'src/lib/cloudinary';

@Injectable()
export class UploadService {
  async uploadImage(
    image: Express.Multer.File,
  ): Promise<{ public_url: string; id: string }> {
    if (!image) throw new BadRequestException('Image is required');

    const uploadResult = await cloudinary.uploader.upload(image.path);
    return { public_url: uploadResult.secure_url, id: uploadResult.public_id };
  }

  async uploadImages(
    images: Express.Multer.File[],
  ): Promise<{ [index: number]: { public_url: string; id: string } }> {
    if (!images) throw new BadRequestException('Images not provided');

    const results: { [index: number]: { public_url: string; id: string } } = {};
    for (let index = 0; index < images.length; index++) {
      const uploadResult = await cloudinary.uploader.upload(images[index].path);
      results[index] = {
        public_url: uploadResult.secure_url,
        id: uploadResult.public_id,
      };
    }
    return results;
  }

  async deleteImage(public_id: string): Promise<any> {
    return cloudinary.uploader.destroy(public_id);
  }
}
