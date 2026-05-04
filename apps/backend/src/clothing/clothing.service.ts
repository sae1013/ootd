import { Injectable, NotFoundException } from '@nestjs/common';
import { Category, Season } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { OpenAIService } from '../openai/openai.service';
import { StorageService } from '../storage/storage.service';
import { CreateClothingDto } from './dto/create-clothing.dto';

@Injectable()
export class ClothingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly openai: OpenAIService,
    private readonly storage: StorageService,
  ) {}

  list(userId: string, category?: Category) {
    return this.prisma.clothingItem.findMany({
      where: { userId, ...(category && { category }) },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const item = await this.prisma.clothingItem.findFirst({
      where: { id, userId },
    });
    if (!item) throw new NotFoundException('옷을 찾을 수 없어요');
    return item;
  }

  /**
   * 옷 등록 흐름:
   * 1) 클라이언트가 압축한 이미지를 업로드
   * 2) Storage에 저장 → URL 획득
   * 3) OpenAI Vision으로 메타데이터 자동 추출
   * 4) DB에 저장
   */
  async create(userId: string, file: Express.Multer.File, dto: CreateClothingDto) {
    const imageUrl = await this.storage.upload(file);

    // Vision으로 자동 분석 (이름/카테고리/색상 등 dto에 없는 경우 채워줌)
    const analyzed = await this.openai.analyzeClothing(imageUrl);

    return this.prisma.clothingItem.create({
      data: {
        userId,
        imageUrl,
        name: dto.name ?? analyzed.name,
        category: dto.category ?? analyzed.category,
        subCategory: dto.subCategory ?? analyzed.subCategory,
        color: dto.color ?? analyzed.color,
        season: (dto.season ?? analyzed.season) as Season,
        moodTags: dto.moodTags ?? analyzed.moodTags,
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    return this.prisma.clothingItem.delete({ where: { id } });
  }
}
