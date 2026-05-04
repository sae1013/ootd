import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { Category, Season, ClothingItem } from '@prisma/client';
import { OutfitSuggestion } from '../recommend/recommend.service';

interface AnalyzedClothing {
  name: string;
  category: Category;
  subCategory: string;
  color: string;
  season: Season;
  moodTags: string[];
}

interface RecommendInput {
  closet: Pick<ClothingItem, 'id' | 'name' | 'category' | 'subCategory' | 'color' | 'season' | 'moodTags'>[];
  weather: { temperature: number; condition: string };
  occasion?: string;
  style?: string;
  count: number;
}

@Injectable()
export class OpenAIService {
  private readonly logger = new Logger(OpenAIService.name);
  private readonly client: OpenAI;
  private readonly visionModel: string;
  private readonly textModel: string;
  private readonly imageModel: string;

  constructor(config: ConfigService) {
    this.client = new OpenAI({ apiKey: config.get<string>('openai.apiKey') });
    this.visionModel = config.get<string>('openai.visionModel') ?? 'gpt-4o';
    this.textModel = config.get<string>('openai.textModel') ?? 'gpt-4o-mini';
    this.imageModel = config.get<string>('openai.imageModel') ?? 'gpt-image-1';
  }

  /** Vision: 옷 사진 → 메타데이터 추출 */
  async analyzeClothing(imageUrl: string): Promise<AnalyzedClothing> {
    const res = await this.client.chat.completions.create({
      model: this.visionModel,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            '당신은 패션 스타일리스트입니다. 옷 사진을 보고 메타데이터를 JSON으로 추출하세요. ' +
            'category 는 TOP|BOTTOM|OUTER|SHOES|BAG|ACCESSORY 중 하나, ' +
            'season 은 SS|FW|ALL 중 하나여야 합니다. ' +
            'moodTags 는 한국어 형용사 2~4개. (예: "따뜻한 느낌", "베이직", "부드러운 소재")',
        },
        {
          role: 'user',
          content: [
            { type: 'text', text: '이 옷을 분석해주세요.' },
            { type: 'image_url', image_url: { url: imageUrl } },
          ],
        },
      ],
    });

    const content = res.choices[0]?.message?.content ?? '{}';
    return JSON.parse(content) as AnalyzedClothing;
  }

  /** GPT: 옷장 + 컨텍스트 → 코디 추천 N개 */
  async recommendOutfits(input: RecommendInput): Promise<OutfitSuggestion[]> {
    const closetText = input.closet
      .map(
        (c) =>
          `- ${c.id} | ${c.name} | ${c.category}${c.subCategory ? '/' + c.subCategory : ''} | ${c.color ?? '-'} | ${c.season} | tags: ${c.moodTags.join(', ')}`,
      )
      .join('\n');

    const userMessage = [
      `날씨: ${input.weather.temperature}°C, ${input.weather.condition}`,
      input.occasion ? `상황: ${input.occasion}` : '',
      input.style ? `선호 스타일: ${input.style}` : '',
      '',
      '옷장 (id | 이름 | 카테고리 | 색상 | 계절 | 무드):',
      closetText,
      '',
      `위 옷장에서 ${input.count}개의 코디 조합을 추천해주세요.`,
      '각 코디는 상의, 하의, 아우터(필요시), 신발, (선택) 가방으로 구성합니다.',
      '응답은 다음 JSON 스키마로:',
      '{ "outfits": [{ "title": string, "description": string, "itemIds": string[], "contextTags": string[] }] }',
    ].join('\n');

    const res = await this.client.chat.completions.create({
      model: this.textModel,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            '당신은 한국어로 답하는 패션 큐레이터입니다. 보유한 옷만 사용해 코디를 제안하고, ' +
            '제목은 8자 내외 한국어, 설명은 1문장. itemIds는 반드시 입력으로 받은 id 사용.',
        },
        { role: 'user', content: userMessage },
      ],
    });

    const content = res.choices[0]?.message?.content ?? '{"outfits":[]}';
    const parsed = JSON.parse(content) as { outfits: OutfitSuggestion[] };
    return parsed.outfits ?? [];
  }

  /** Image: 코디 비주얼 생성 */
  async generateOutfitImage(items: ClothingItem[]): Promise<{ url: string }> {
    const description = items
      .map((i) => `${i.color ?? ''} ${i.subCategory ?? i.category} ${i.name}`.trim())
      .join(', ');

    this.logger.log(`Generating outfit image for: ${description}`);

    const res = await this.client.images.generate({
      model: this.imageModel,
      prompt: `미니멀하고 따뜻한 톤의 코디 평면 컴포지션. 다음 아이템: ${description}. 베이지 배경, 부드러운 자연광.`,
      size: '1024x1024',
      n: 1,
    });

    const url = res.data?.[0]?.url ?? '';
    return { url };
  }
}
