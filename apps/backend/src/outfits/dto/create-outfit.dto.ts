import { IsArray, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOutfitDto {
  @ApiProperty({ example: '모던한 출근 룩' })
  @IsString()
  title!: string;

  @ApiPropertyOptional({ example: '단정하면서도 세련된 무드의 룩이에요.' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ type: [String], example: ['uuid-1', 'uuid-2', 'uuid-3'] })
  @IsArray()
  @IsUUID('all', { each: true })
  itemIds!: string[];

  @ApiPropertyOptional({ type: [String], example: ['10°C / 맑음', '출근', '격식 있는 자리'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  contextTags?: string[];

  @ApiPropertyOptional({ example: 'ootd/outfits/abc.png', description: '/recommend/image 가 반환한 imageKey' })
  @IsOptional()
  @IsString()
  imageKey?: string;
}
