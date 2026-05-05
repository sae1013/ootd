import { IsArray, IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Category, Season } from '@prisma/client';

export class CreateClothingDto {
  @ApiProperty({ example: 'clothing/abc-123.jpg', description: 'presigned upload 후 받은 S3 object key' })
  @IsString()
  @IsNotEmpty()
  imageKey!: string;

  @ApiPropertyOptional({ example: '크림 라운드 니트' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ enum: Category })
  @IsOptional()
  @IsEnum(Category)
  category?: Category;

  @ApiPropertyOptional({ example: '니트' })
  @IsOptional()
  @IsString()
  subCategory?: string;

  @ApiPropertyOptional({ example: '아이보리' })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiPropertyOptional({ enum: Season })
  @IsOptional()
  @IsEnum(Season)
  season?: Season;

  @ApiPropertyOptional({ example: ['따뜻한 느낌', '베이직'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  moodTags?: string[];
}
