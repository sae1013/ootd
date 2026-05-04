import { IsInt, IsOptional, IsString, Max, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class WeatherDto {
  @ApiProperty({ example: 7 })
  @IsInt()
  temperature!: number;

  @ApiProperty({ example: '맑음' })
  @IsString()
  condition!: string;
}

export class RecommendDto {
  @ApiProperty({ type: WeatherDto })
  @ValidateNested()
  @Type(() => WeatherDto)
  weather!: WeatherDto;

  @ApiPropertyOptional({ example: '출근' })
  @IsOptional()
  @IsString()
  occasion?: string;

  @ApiPropertyOptional({ example: '미니멀' })
  @IsOptional()
  @IsString()
  style?: string;

  @ApiPropertyOptional({ example: 3, minimum: 1, maximum: 5 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  count?: number;
}
