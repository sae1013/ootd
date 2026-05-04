import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OpenAIService } from '../openai/openai.service';
import { RecommendDto } from './dto/recommend.dto';

export interface OutfitSuggestion {
  title: string;
  description: string;
  itemIds: string[];
  contextTags: string[];
}

@Injectable()
export class RecommendService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly openai: OpenAIService,
  ) {}

  /**
   * 코디 추천:
   * 1) 사용자 옷장 메타데이터 로드
   * 2) 날씨/일정/스타일 컨텍스트와 함께 GPT-4에 전달
   * 3) 적합한 옷 조합 N개 반환
   */
  async recommend(userId: string, dto: RecommendDto): Promise<OutfitSuggestion[]> {
    const closet = await this.prisma.clothingItem.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        category: true,
        subCategory: true,
        color: true,
        season: true,
        moodTags: true,
      },
    });

    if (closet.length === 0) return [];

    return this.openai.recommendOutfits({
      closet,
      weather: dto.weather,
      occasion: dto.occasion,
      style: dto.style,
      count: dto.count ?? 3,
    });
  }

  /** 코디 비주얼 이미지 생성 (gpt-image-1) */
  async generateOutfitImage(userId: string, itemIds: string[]) {
    const items = await this.prisma.clothingItem.findMany({
      where: { id: { in: itemIds }, userId },
    });
    return this.openai.generateOutfitImage(items);
  }
}
