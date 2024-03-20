import { Injectable } from '@nestjs/common';
import cloudinary from 'src/lib/cloudinary';

@Injectable()
export class UploadService {
  async uploadImages(
    images: Express.Multer.File[],
  ): Promise<{ [index: number]: { public_url: string; id: string } }> {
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

  async uploadImage(
    image: Express.Multer.File,
  ): Promise<{ public_url: string; id: string }> {
    const uploadResult = await cloudinary.uploader.upload(image.path);
    return { public_url: uploadResult.secure_url, id: uploadResult.public_id };
  }

  async deleteImage(public_id: string): Promise<any> {
    return cloudinary.uploader.destroy(public_id);
  }
}
