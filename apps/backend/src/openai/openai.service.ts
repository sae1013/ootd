import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI, { toFile } from 'openai';
import { Category, Season, ClothingItem } from '@prisma/client';
import { OutfitSuggestion } from '../recommend/recommend.service';
import { StorageService } from '../storage/storage.service';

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

  constructor(
    config: ConfigService,
    private readonly storage: StorageService,
  ) {
    this.client = new OpenAI({ apiKey: config.get<string>('openai.apiKey') });
    this.visionModel = config.get<string>('openai.visionModel') ?? 'gpt-4o';
    this.textModel = config.get<string>('openai.textModel') ?? 'gpt-4o-mini';
    this.imageModel = config.get<string>('openai.imageModel') ?? 'gpt-image-1';
  }

  /** Vision: 옷 사진 → 메타데이터 추출 */
  async analyzeClothing(imageUrl: string): Promise<AnalyzedClothing> {
    this.logger.log(`[vision] analyzeClothing model=${this.visionModel}`);
    const res = await this.client.chat.completions.create({
      model: this.visionModel,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            '당신은 패션 스타일리스트입니다. 옷 사진을 보고 메타데이터를 JSON으로 추출하세요. ' +
            '응답 JSON 키: name, category, subCategory, color, season, moodTags. ' +
            'name 은 한국어로 8자 내외 (예: "크림 라운드 니트"). ' +
            'category 는 TOP|BOTTOM|OUTER|SHOES|BAG|ACCESSORY 중 하나. ' +
            'subCategory 는 한국어 (예: "니트", "청바지"). ' +
            'color 는 한국어 색상명 (예: "아이보리"). ' +
            'season 은 SS|FW|ALL 중 하나. ' +
            'moodTags 는 한국어 형용사 2~4개 배열 (예: ["따뜻한 느낌", "베이직"]). ' +
            '모든 필드는 반드시 채워야 합니다.',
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
    this.logger.log(`[vision] response: ${content}`);
    return JSON.parse(content) as AnalyzedClothing;
  }

  /**
   * GPT 큐레이션 — 라운드로빈으로 만든 후보 페어들 중 색감/무드 조화 좋은 N개 선택.
   * 응답 itemIds 는 반드시 후보 안에서 와야 함.
   * 실패/검증 미달 시 호출자(RecommendService)가 fallback 처리.
   */
  async curateOutfits(input: {
    closet: Pick<ClothingItem, 'id' | 'name' | 'category' | 'subCategory' | 'color' | 'season' | 'moodTags'>[];
    candidates: Array<{ itemIds: string[] }>;
    count: number;
  }): Promise<OutfitSuggestion[]> {
    const closetText = input.closet
      .map(
        (c) =>
          `- ${c.id} | ${c.name} | ${c.category}${c.subCategory ? '/' + c.subCategory : ''} | ${c.color ?? '-'} | ${c.season} | tags: ${c.moodTags.join(', ')}`,
      )
      .join('\n');

    const candidatesText = input.candidates
      .map((c, i) => `[${i}] itemIds: ${JSON.stringify(c.itemIds)}`)
      .join('\n');

    const userMessage = [
      '옷장 (id | 이름 | 카테고리 | 색상 | 계절 | 무드):',
      closetText,
      '',
      '후보 페어 (라운드로빈으로 사전 생성):',
      candidatesText,
      '',
      `위 후보 중 색감/무드 조화가 가장 좋은 ${input.count}개를 선택해주세요.`,
      '응답 JSON 스키마:',
      '{ "outfits": [{ "itemIds": string[], "title": string, "description": string, "contextTags": string[] }] }',
      '',
      '제약:',
      '- itemIds 는 반드시 위 후보 페어 중 하나의 값과 정확히 일치 (순서 포함)',
      '- title 은 8자 내외 한국어 (예: "베이지 미니멀룩")',
      '- description 은 1문장 한국어 — 색감/무드 어울림 포인트 강조',
      '- contextTags 는 한국어 형용사 2~4개',
    ].join('\n');

    this.logger.log(
      `[curation] request model=${this.textModel} candidates=${input.candidates.length} count=${input.count}`,
    );
    const res = await this.client.chat.completions.create({
      model: this.textModel,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            '당신은 한국어로 답하는 패션 큐레이터입니다. 색감, 톤온톤, 무드 조화를 우선해서 ' +
            '제시된 후보 페어 중 가장 어울리는 코디만 골라 추천합니다.',
        },
        { role: 'user', content: userMessage },
      ],
    });

    const content = res.choices[0]?.message?.content ?? '{"outfits":[]}';
    this.logger.log(`[curation] raw response: ${content}`);
    const parsed = JSON.parse(content) as { outfits: OutfitSuggestion[] };
    this.logger.log(
      `[curation] parsed ${parsed.outfits?.length ?? 0} outfits: ${JSON.stringify(parsed.outfits ?? [], null, 0)}`,
    );
    return parsed.outfits ?? [];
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

  /**
   * Image: 코디 비주얼 생성 — 옷 사진을 reference로 전달해 색감/패턴을 보존.
   * `images.edit` 사용. 호출자가 S3 등에 업로드.
   */
  async generateOutfitImage(items: ClothingItem[]): Promise<{ bytes: Buffer; contentType: string }> {
    const description = items
      .map((i) => `${i.color ?? ''} ${i.subCategory ?? i.category} ${i.name}`.trim())
      .join(', ');

    this.logger.log(`Generating outfit image (edit) model=${this.imageModel} for: ${description}`);

    // 실제 옷 사진을 reference로 — DB의 imageUrl 컬럼은 S3 key를 저장한다 (스토리지 컨벤션)
    const references = await Promise.all(
      items.map(async (item, idx) => {
        const { bytes, contentType } = await this.storage.fetchBytes(item.imageUrl);
        const ext = (contentType.split('/')[1] ?? 'jpg').replace('jpeg', 'jpg');
        this.logger.log(`  ref[${idx}] key=${item.imageUrl} bytes=${bytes.length} ct=${contentType}`);
        return await toFile(Buffer.from(bytes), `item-${idx}.${ext}`, { type: contentType });
      }),
    );
    this.logger.log(`prepared ${references.length} reference files for images.edit`);

    const prompt = [
      '제공된 옷 사진들을 한 장의 평면(flat-lay) 코디 컴포지션으로 합쳐주세요.',
      '필수 조건:',
      '- 원본 사진의 **색감, 색상, 패턴, 재질, 텍스처를 그대로 보존**할 것',
      '- 색상이나 무늬를 임의로 바꾸거나 새로운 디자인을 추가하지 말 것',
      '- 의류 자체는 정면에서 본 모습으로 자연스럽게 펼쳐 배치',
      '- 배경: 부드러운 베이지/오프화이트, 자연광',
      '- 사람/마네킹/소품/장식 없음. 의류만 노출',
      `- 구성: ${description}`,
    ].join('\n');

    const res = await this.client.images.edit({
      model: this.imageModel,
      image: references,
      prompt,
      size: '1024x1024',
      n: 1,
    });

    const first = res.data?.[0];
    if (first?.b64_json) {
      return { bytes: Buffer.from(first.b64_json, 'base64'), contentType: 'image/png' };
    }
    if (first?.url) {
      const downloaded = await fetch(first.url);
      const arr = await downloaded.arrayBuffer();
      return { bytes: Buffer.from(arr), contentType: downloaded.headers.get('content-type') ?? 'image/png' };
    }
    throw new Error('이미지 응답이 비어있어요.');
  }
}
