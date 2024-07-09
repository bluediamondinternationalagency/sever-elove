import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateMaterialPointsCategoryDto {
  @ApiProperty({
    description: 'The title of the category',
    example: 'Romantic',
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiPropertyOptional({
    description: 'The description of the category',
    example: 'More information about the category',
  })
  @IsOptional()
  @IsString()
  description: string;
}
