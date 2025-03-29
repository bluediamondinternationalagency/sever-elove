import {
  BlobServiceClient,
  BlockBlobClient,
  ContainerClient,
} from '@azure/storage-blob';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { unlink } from 'fs/promises';
import constants from 'src/utils/constants';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class UploadService {
  private readonly redisKeyPrefix = 'UPLOAD';
  private blobServiceClient: BlobServiceClient;
  private imageContainerClient: ContainerClient;
  private videoContainerClient: ContainerClient;
  private audioContainerClient: ContainerClient;
  private cdnEndpoint: string;

  constructor(
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
  ) {
    // Initialize Azure Storage
    this.blobServiceClient = BlobServiceClient.fromConnectionString(
      configService.getOrThrow<string>('AZURE_STORAGE_CONNECTION_STRING'),
    );

    // Initialize container clients
    this.imageContainerClient = this.blobServiceClient.getContainerClient(
      constants.IMAGE_UPLOAD_PATH,
    );
    this.videoContainerClient = this.blobServiceClient.getContainerClient(
      constants.VIDEO_UPLOAD_PATH,
    );
    this.audioContainerClient = this.blobServiceClient.getContainerClient(
      constants.AUDIO_UPLOAD_PATH,
    );

    // CDN endpoint (if configured)
    this.cdnEndpoint = configService.get<string>('AZURE_CDN_ENDPOINT') || '';
  }

  private getBlobClient(
    containerClient: ContainerClient,
    filename: string,
  ): BlockBlobClient {
    return containerClient.getBlockBlobClient(filename);
  }

  private getPublicUrl(containerName: string, blobName: string): string {
    if (this.cdnEndpoint) {
      return `${this.cdnEndpoint}/${containerName}/${blobName}`;
    }

    const azureStorageAccount = this.configService.get<string>(
      'AZURE_STORAGE_ACCOUNT',
    );

    // If no CDN, use direct storage URL
    return `https://${azureStorageAccount}.blob.core.windows.net/${containerName}/${blobName}`;
  }

  async uploadImage(
    image: Express.Multer.File,
  ): Promise<{ public_url: string }> {
    if (!image) throw new BadRequestException('Image is required');

    if (!image.mimetype.includes('image'))
      throw new BadRequestException('Invalid image provided');

    const blobName = `${Date.now()}_${image.filename}`;
    const blockBlobClient = this.getBlobClient(
      this.imageContainerClient,
      blobName,
    );

    // Set content type
    const options = {
      blobHTTPHeaders: {
        blobContentType: image.mimetype,
      },
    };

    // Upload file from local path
    await blockBlobClient.uploadFile(image.path, options);

    const public_url = this.getPublicUrl(constants.IMAGE_UPLOAD_PATH, blobName);

    // Delete image after upload
    await unlink(image.path).catch((err) => {
      console.error('Unable to delete image after upload', err);
    });

    // Save public_url:blobName pair to redis
    await this.redisService
      .save(
        `${this.redisKeyPrefix}:${public_url}`,
        `${constants.IMAGE_UPLOAD_PATH}/${blobName}`,
      )
      .catch((err) => console.error('Unable to save blob info to redis', err));

    return { public_url };
  }

  async uploadImages(
    images: Express.Multer.File[],
  ): Promise<{ [index: number]: string }> {
    if (!images) throw new BadRequestException('Images not provided');

    const imagePromises = images.map(async (image) => {
      if (!image.mimetype.includes('image'))
        throw new BadRequestException('Invalid image provided');

      return this.uploadImage(image);
    });

    const results = await Promise.all(imagePromises);
    return results.reduce((acc, result, index) => {
      acc[index] = result.public_url;
      return acc;
    }, {});
  }

  async uploadVideo(
    video: Express.Multer.File,
  ): Promise<{ public_url: string }> {
    if (!video) throw new BadRequestException('Video is required');

    if (!video.mimetype.includes('video'))
      throw new BadRequestException('Invalid video provided');

    const blobName = `${Date.now()}_${video.filename}`;
    const blockBlobClient = this.getBlobClient(
      this.videoContainerClient,
      blobName,
    );

    // Set content type
    const options = {
      blobHTTPHeaders: {
        blobContentType: video.mimetype,
      },
    };

    // Upload file from local path
    await blockBlobClient.uploadFile(video.path, options);

    const public_url = this.getPublicUrl(constants.VIDEO_UPLOAD_PATH, blobName);

    // Delete video after upload
    await unlink(video.path).catch((err) => {
      console.error('Unable to delete video after upload', err);
    });

    // Save public_url:blobName pair to redis
    await this.redisService
      .save(
        `${this.redisKeyPrefix}:${public_url}`,
        `${constants.VIDEO_UPLOAD_PATH}/${blobName}`,
      )
      .catch((err) => console.error('Unable to save blob info to redis', err));

    return { public_url };
  }

  async uploadVideos(
    videos: Express.Multer.File[],
  ): Promise<{ [index: number]: string }> {
    if (!videos) throw new BadRequestException('Videos not provided');

    const videoPromises = videos.map(async (video) => {
      if (!video.mimetype.includes('video'))
        throw new BadRequestException('Invalid video provided');

      return this.uploadVideo(video);
    });

    const results = await Promise.all(videoPromises);
    return results.reduce((acc, result, index) => {
      acc[index] = result.public_url;
      return acc;
    }, {});
  }

  async uploadAudio(audio: Express.Multer.File) {
    if (!audio) throw new BadRequestException('Audio is required');

    if (!audio.mimetype.includes('audio'))
      throw new BadRequestException('Invalid audio provided');

    const blobName = `${Date.now()}_${audio.filename}`;
    const blockBlobClient = this.getBlobClient(
      this.audioContainerClient,
      blobName,
    );

    // Set content type
    const options = {
      blobHTTPHeaders: {
        blobContentType: audio.mimetype,
      },
    };

    // Upload file from local path
    await blockBlobClient.uploadFile(audio.path, options);

    const public_url = this.getPublicUrl(constants.AUDIO_UPLOAD_PATH, blobName);

    // Delete audio after upload
    await unlink(audio.path).catch((err) => {
      console.error('Unable to delete audio after upload', err);
    });

    // Save public_url:blobName pair to redis
    await this.redisService.save(
      `${this.redisKeyPrefix}:${public_url}`,
      `${constants.AUDIO_UPLOAD_PATH}/${blobName}`,
    );

    return {
      public_url,
    };
  }

  async delete(public_url: string): Promise<any> {
    // Fetch blob_path from redis
    const blobPath = await this.redisService.get(
      `${this.redisKeyPrefix}:${public_url}`,
    );

    if (!blobPath) return;

    if (typeof blobPath !== 'string')
      throw new BadRequestException('Invalid blob path');

    // Extract container and blob name from path
    const [containerName, blobName] = blobPath.split('/', 2);

    // Get container client
    const containerClient =
      this.blobServiceClient.getContainerClient(containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    try {
      // Check if blob exists
      const exists = await blockBlobClient.exists();
      if (!exists) {
        throw new NotFoundException('Resource not found');
      }

      // Delete the blob
      await blockBlobClient.delete();

      // Delete public_url:blobPath pair from redis
      await this.redisService.delete(`${this.redisKeyPrefix}:${public_url}`);

      return { result: 'ok' };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to delete resource');
    }
  }
}
