import { ApiProperty } from '@nestjs/swagger';

export class UploadImageEntity {
  @ApiProperty({
    type: String,
    description: 'The image public url',
    example: 'https://res.cloudinary.com/.../image.png',
  })
  public_url: string;

  @ApiProperty({
    type: String,
    description: 'The image public id',
    example: 'image.png',
  })
  id: string;
}

export class UploadImagesEntity {
  @ApiProperty({
    description:
      'An object containing a mapping of the public URL and id of each uploaded image to its index',
    example: {
      1: {
        public_url: 'https://res.cloudinary.com/.../image.png',
        id: 'image.png',
      },
    },
  })
  index: UploadImageEntity;
}
