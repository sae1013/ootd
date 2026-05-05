import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { OpenAIService } from '../openai/openai.service';
import { StorageService } from '../storage/storage.service';
import { RecommendDto } from './dto/recommend.dto';

export interface OutfitSuggestion {
  title: string;
  description: string;
  itemIds: string[];
  contextTags: string[];
}

@Injectable()
export class RecommendService {
  private readonly logger = new Logger(RecommendService.name);
  private readonly useCuration: boolean;

  constructor(
    private readonly prisma: PrismaService,
    private readonly openai: OpenAIService,
    private readonly storage: StorageService,
    config: ConfigService,
  ) {
    // env: OPENAI_USE_CURATION (default true)
    const flag = config.get<string>('openai.useCuration');
    this.useCuration = flag === undefined ? true : flag !== 'false';
  }

  /**
   * 옷장 매칭 — 라운드로빈으로 후보 풀(count×5)을 만든 뒤,
   * useCuration=true 면 GPT가 색감/무드 조화 점수로 N개 큐레이션. 실패 시 라운드로빈 결과 fallback.
   */
  async matchByCloset(userId: string, count: number = 3): Promise<OutfitSuggestion[]> {
    const candidates = await this.buildCandidatePool(userId, count * 5);
    if (candidates.length === 0) return [];
    if (!this.useCuration || candidates.length <= count) {
      return candidates.slice(0, count);
    }
    try {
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
      const curated = await this.openai.curateOutfits({
        closet,
        candidates: candidates.map((c) => ({ itemIds: c.itemIds })),
        count,
      });
      const validIds = new Set(candidates.map((c) => c.itemIds.join('|')));
      const filtered = curated.filter((o) => validIds.has(o.itemIds.join('|')));
      if (filtered.length < count) {
        this.logger.warn(
          `LLM curation: ${curated.length}개 응답 중 ${filtered.length}개만 유효 → 부족분은 라운드로빈으로 채움`,
        );
        const seen = new Set(filtered.map((o) => o.itemIds.join('|')));
        for (const c of candidates) {
          if (filtered.length >= count) break;
          if (!seen.has(c.itemIds.join('|'))) filtered.push(c);
        }
      }
      return filtered.slice(0, count);
    } catch (e: any) {
      this.logger.error(`LLM curation 실패, 라운드로빈으로 fallback: ${e?.message ?? e}`);
      return candidates.slice(0, count);
    }
  }

  /**
   * 라운드로빈 후보 풀 생성. 다양성 극대화 4중 전략:
   * 1) 모든 TOP/BOTTOM 한 번씩 다 쓴 뒤 cycle
   * 2) SHOES/OUTER 라운드로빈으로 자동 포함
   * 3) 같은 페어 dedupe
   * 4) 인접 일자 같은 TOP/BOTTOM swap (큐레이션 안 쓸 때 의미 있음)
   */
  private async buildCandidatePool(userId: string, count: number): Promise<OutfitSuggestion[]> {
    const items = await this.prisma.clothingItem.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        category: true,
        subCategory: true,
        color: true,
        moodTags: true,
      },
    });

    const tops = items.filter((i) => i.category === 'TOP');
    const bottoms = items.filter((i) => i.category === 'BOTTOM');
    if (tops.length === 0 || bottoms.length === 0) return [];

    const shoes = items.filter((i) => i.category === 'SHOES');
    const outers = items.filter((i) => i.category === 'OUTER');

    const shuffledTops = shuffle(tops);
    const shuffledBottoms = shuffle(bottoms);
    const shuffledShoes = shuffle(shoes);
    const shuffledOuters = shuffle(outers);

    type Pair = { top: typeof tops[number]; bottom: typeof bottoms[number] };
    const seen = new Set<string>();
    const pairs: Pair[] = [];

    // 1) 라운드로빈 — 모든 TOP × 모든 BOTTOM 조합을 균등 인덱싱으로 순회 → unique 우선
    const total = shuffledTops.length * shuffledBottoms.length;
    for (let i = 0; pairs.length < count && i < total; i++) {
      // 두 축이 동시에 진행되도록 cycle: TOP은 i, BOTTOM은 i + (i / tops.length) shift
      const top = shuffledTops[i % shuffledTops.length];
      const shift = Math.floor(i / shuffledTops.length);
      const bottom = shuffledBottoms[(i + shift) % shuffledBottoms.length];
      const sig = `${top.id}|${bottom.id}`;
      if (seen.has(sig)) continue;
      seen.add(sig);
      pairs.push({ top, bottom });
    }

    // 2) 그래도 부족하면 (TOP×BOTTOM unique 조합 < count) cycle 허용하면서 채움
    while (pairs.length < count) {
      const idx = pairs.length;
      const top = shuffledTops[idx % shuffledTops.length];
      const bottom = shuffledBottoms[idx % shuffledBottoms.length];
      pairs.push({ top, bottom });
    }

    // 3) 인접 일자에 같은 TOP 또는 BOTTOM 연달아 등장 회피 (간단한 swap)
    for (let i = 1; i < pairs.length; i++) {
      const prev = pairs[i - 1];
      const cur = pairs[i];
      if (prev.top.id === cur.top.id || prev.bottom.id === cur.bottom.id) {
        for (let j = i + 1; j < pairs.length; j++) {
          const cand = pairs[j];
          if (cand.top.id !== prev.top.id && cand.bottom.id !== prev.bottom.id) {
            [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
            break;
          }
        }
      }
    }

    // 4) 신발/아우터를 라운드로빈으로 추가 — 같은 TOP/BOTTOM 페어라도 신발 다르면 시각적 변주
    return pairs.map((p, idx) => {
      const itemIds: string[] = [p.top.id, p.bottom.id];
      const titleParts: string[] = [p.top.subCategory ?? p.top.name, p.bottom.subCategory ?? p.bottom.name];

      if (shuffledShoes.length > 0) {
        const sh = shuffledShoes[idx % shuffledShoes.length];
        itemIds.push(sh.id);
      }
      if (shuffledOuters.length > 0) {
        const o = shuffledOuters[idx % shuffledOuters.length];
        itemIds.push(o.id);
      }

      const colorBlend = [p.top.color, p.bottom.color].filter(Boolean).join(' × ');
      return {
        title: titleParts.join(' × '),
        description: `${p.top.name}과 ${p.bottom.name}의 매칭${colorBlend ? ` · ${colorBlend}` : ''}`,
        itemIds,
        contextTags: Array.from(
          new Set([...(p.top.moodTags ?? []), ...(p.bottom.moodTags ?? [])]),
        ).slice(0, 4),
      };
    });
  }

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

  /** 코디 비주얼 이미지 생성 → S3 업로드 → presigned GET URL과 key 반환 */
  async generateOutfitImage(userId: string, itemIds: string[]) {
    const items = await this.prisma.clothingItem.findMany({
      where: { id: { in: itemIds }, userId },
    });
    console.log('[recommend.image] items:', items.length);
    let bytes: Buffer;
    let contentType: string;
    try {
      const out = await this.openai.generateOutfitImage(items);
      bytes = out.bytes;
      contentType = out.contentType;
      console.log('[recommend.image] openai ok, bytes=', bytes.length, 'ct=', contentType);
    } catch (e: any) {
      console.error('[recommend.image] openai failed', { message: e?.message, status: e?.status, code: e?.code, type: e?.type, body: e?.error });
      throw e;
    }
    const ext = contentType.split('/')[1] ?? 'png';
    const key = this.storage.newKey('ootd/outfits', ext);
    try {
      await this.storage.uploadBytes(key, bytes, contentType);
      console.log('[recommend.image] uploaded to', key);
    } catch (e: any) {
      console.error('[recommend.image] s3 upload failed', { message: e?.message, name: e?.name });
      throw e;
    }
    const imageUrl = await this.storage.createReadUrl(key);
    return { imageKey: key, imageUrl };
  }
}

function shuffle<T>(arr: T[]): T[] {
  return arr
    .map((v) => [Math.random(), v] as const)
    .sort(([a], [b]) => a - b)
    .map(([, v]) => v);
}
