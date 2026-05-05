import { BadRequestException, Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { ClothingItem, Outfit, OutfitItem, WeeklyGenerationStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { RecommendService } from '../recommend/recommend.service';
import { CreateOutfitDto } from './dto/create-outfit.dto';

type OutfitWithItems = Outfit & {
  outfitItems: (OutfitItem & { clothingItem: ClothingItem })[];
};

// TODO(테스트): LLM 큐레이션 검증을 위해 일단 월요일 1일치만 생성. 검증 후 5로 복원.
const WEEKDAY_COUNT = 1;
// 글로벌 큐 동시성 — OpenAI gpt-image-2 (5 req/min) 보호
const IMAGE_GEN_CONCURRENCY = 2;
// 이 시간보다 오래 PENDING/RUNNING 인 job은 stale로 간주 → 자동 FAILED 처리
const STALE_JOB_THRESHOLD_MS = 15 * 60 * 1000;

/** 동시 실행 수를 제한하는 단순 세마포어 — p-limit 같은 ESM 라이브러리 회피 */
class Semaphore {
  private running = 0;
  private waiting: Array<() => void> = [];
  constructor(private readonly max: number) {}

  async run<T>(task: () => Promise<T>): Promise<T> {
    while (this.running >= this.max) {
      await new Promise<void>((resolve) => this.waiting.push(resolve));
    }
    this.running++;
    try {
      return await task();
    } finally {
      this.running--;
      const next = this.waiting.shift();
      if (next) next();
    }
  }
}

@Injectable()
export class OutfitsService implements OnModuleInit {
  private readonly logger = new Logger(OutfitsService.name);
  // 멀티유저 동시 요청 시 OpenAI rate limit 한도 안에서 직렬화
  private static readonly imageGenSemaphore = new Semaphore(IMAGE_GEN_CONCURRENCY);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly recommend: RecommendService,
  ) {}

  /**
   * 서버가 fire-and-forget로 돌리는 job은 dev hot-reload/크래시/배포 시 중도 종료될 수 있다.
   * 부팅 시점에 PENDING/RUNNING 으로 남아있는 orphan job들을 일괄 FAILED 처리.
   */
  async onModuleInit() {
    const result = await this.prisma.weeklyGenerationJob.updateMany({
      where: {
        status: { in: [WeeklyGenerationStatus.PENDING, WeeklyGenerationStatus.RUNNING] },
      },
      data: {
        status: WeeklyGenerationStatus.FAILED,
        error: '서버 재시작으로 중단됨',
        finishedAt: new Date(),
      },
    });
    if (result.count > 0) {
      this.logger.warn(`재부팅 시 ${result.count}개의 orphan job을 FAILED 처리했습니다.`);
    }
  }

  async list(userId: string) {
    const outfits = await this.prisma.outfit.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        outfitItems: { include: { clothingItem: true } },
      },
    });
    return Promise.all(outfits.map((o) => this.withReadUrls(o)));
  }

  async findOne(userId: string, id: string) {
    const outfit = await this.prisma.outfit.findFirst({
      where: { id, userId },
      include: {
        outfitItems: { include: { clothingItem: true } },
      },
    });
    if (!outfit) throw new NotFoundException('코디를 찾을 수 없어요');
    return this.withReadUrls(outfit);
  }

  async create(userId: string, dto: CreateOutfitDto) {
    const outfit = await this.prisma.outfit.create({
      data: {
        userId,
        title: dto.title,
        description: dto.description,
        contextTags: dto.contextTags ?? [],
        // 컬럼명은 generatedImageUrl 이지만 실제로는 S3 object key를 저장한다 (응답 시 presigned로 변환)
        generatedImageUrl: dto.imageKey,
        outfitItems: {
          create: dto.itemIds.map((clothingItemId) => ({ clothingItemId })),
        },
      },
      include: {
        outfitItems: { include: { clothingItem: true } },
      },
    });
    return this.withReadUrls(outfit);
  }

  async toggleBookmark(userId: string, id: string) {
    const outfit = await this.prisma.outfit.findFirst({ where: { id, userId } });
    if (!outfit) throw new NotFoundException('코디를 찾을 수 없어요');
    return this.prisma.outfit.update({
      where: { id: outfit.id },
      data: { isBookmarked: !outfit.isBookmarked },
    });
  }

  /** "이 코디 입기" — 캘린더에 오늘 날짜로 기록 */
  async wear(userId: string, id: string, date?: Date) {
    const outfit = await this.prisma.outfit.findFirst({ where: { id, userId } });
    if (!outfit) throw new NotFoundException('코디를 찾을 수 없어요');
    return this.prisma.outfit.update({
      where: { id },
      data: { wornAt: date ?? new Date() },
    });
  }

  async byDateRange(userId: string, from: Date, to: Date) {
    const outfits = await this.prisma.outfit.findMany({
      where: { userId, wornAt: { gte: from, lte: to } },
      orderBy: { wornAt: 'asc' },
      include: {
        outfitItems: { include: { clothingItem: true } },
      },
    });
    return Promise.all(outfits.map((o) => this.withReadUrls(o)));
  }

  /** 이번주(월~금) scheduledFor 기준 출근룩 조회 */
  async getWeekly(userId: string, ref: Date = new Date()) {
    const monday = getMondayOf(ref);
    const friday = addDays(monday, WEEKDAY_COUNT - 1);
    const outfits = await this.prisma.outfit.findMany({
      where: { userId, scheduledFor: { gte: monday, lte: friday } },
      orderBy: { scheduledFor: 'asc' },
      include: {
        outfitItems: { include: { clothingItem: true } },
      },
    });
    return Promise.all(outfits.map((o) => this.withReadUrls(o)));
  }

  /**
   * 사용자의 진행중 job (PENDING/RUNNING) 1건. 없으면 가장 최근 완료/실패 1건.
   * STALE_JOB_THRESHOLD_MS 보다 오래 살아있는 active job은 stale로 간주 → FAILED 처리 후 반환.
   * (프론트 무한 polling 방어)
   */
  async getActiveJob(userId: string) {
    const active = await this.prisma.weeklyGenerationJob.findFirst({
      where: { userId, status: { in: [WeeklyGenerationStatus.PENDING, WeeklyGenerationStatus.RUNNING] } },
      orderBy: { createdAt: 'desc' },
    });

    if (active) {
      const ageMs = Date.now() - new Date(active.createdAt).getTime();
      if (ageMs > STALE_JOB_THRESHOLD_MS) {
        const failed = await this.prisma.weeklyGenerationJob.update({
          where: { id: active.id },
          data: {
            status: WeeklyGenerationStatus.FAILED,
            error: 'stale: 처리 시간 초과',
            finishedAt: new Date(),
          },
        });
        this.logger.warn(`stale job ${active.id} (age=${Math.round(ageMs / 1000)}s) → FAILED`);
        return failed;
      }
      return active;
    }
    return this.prisma.weeklyGenerationJob.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * 이번주 출근룩 비동기 생성 시작:
   * - 진행중인 job 있으면 그걸 그대로 반환 (중복 호출 방지)
   * - 없으면 PENDING job 생성 + fire-and-forget 으로 백그라운드 실행
   * - 클라는 jobId로 polling, 또는 추후 push 알림 (Phase 2)
   */
  async startWeekly(userId: string) {
    // stale active job 자동 정리를 거친 후 진행중 여부 판단
    const active = await this.getActiveJob(userId);
    if (
      active &&
      (active.status === WeeklyGenerationStatus.PENDING ||
        active.status === WeeklyGenerationStatus.RUNNING)
    ) {
      return active;
    }

    // 옷장 검증을 먼저 — fail fast
    const closetCount = await this.prisma.clothingItem.count({
      where: { userId, category: { in: ['TOP', 'BOTTOM'] } },
    });
    if (closetCount === 0) {
      throw new BadRequestException('상의/하의를 각각 1개 이상 옷장에 등록해주세요.');
    }

    const job = await this.prisma.weeklyGenerationJob.create({
      data: { userId, status: WeeklyGenerationStatus.PENDING, total: WEEKDAY_COUNT },
    });

    // fire-and-forget — 호출자에겐 즉시 반환
    void this.runWeeklyJob(job.id, userId).catch((e) =>
      this.logger.error(`weekly job ${job.id} unhandled: ${e?.message ?? e}`),
    );

    return job;
  }

  private async runWeeklyJob(jobId: string, userId: string, ref: Date = new Date()) {
    try {
      await this.prisma.weeklyGenerationJob.update({
        where: { id: jobId },
        data: { status: WeeklyGenerationStatus.RUNNING },
      });

      let suggestions = await this.recommend.matchByCloset(userId, WEEKDAY_COUNT);
      if (suggestions.length === 0) {
        throw new BadRequestException('상의/하의를 각각 1개 이상 옷장에 등록해주세요.');
      }
      while (suggestions.length < WEEKDAY_COUNT) {
        suggestions = suggestions.concat(suggestions.slice(0, WEEKDAY_COUNT - suggestions.length));
      }

      const monday = getMondayOf(ref);
      const sliced = suggestions.slice(0, WEEKDAY_COUNT);

      // 인덱스 순서 유지하며 동시성 제한 + 429 백오프
      const generated = await Promise.all(
        sliced.map(async (sug, idx) =>
          OutfitsService.imageGenSemaphore.run(async () => {
            const { imageKey } = await withRetryOn429(() =>
              this.recommend.generateOutfitImage(userId, sug.itemIds),
            );
            // 한 장 끝날 때마다 진행률 업데이트
            await this.prisma.weeklyGenerationJob.update({
              where: { id: jobId },
              data: { progress: { increment: 1 } },
            });
            return { sug, imageKey, scheduledFor: addDays(monday, idx) };
          }),
        ),
      );

      const friday = addDays(monday, WEEKDAY_COUNT - 1);
      // TODO: 기존 outfit S3 이미지 삭제는 후속 정리 작업
      await this.prisma.$transaction(async (tx) => {
        await tx.outfit.deleteMany({
          where: { userId, scheduledFor: { gte: monday, lte: friday } },
        });
        await Promise.all(
          generated.map(({ sug, imageKey, scheduledFor }) =>
            tx.outfit.create({
              data: {
                userId,
                title: sug.title,
                description: sug.description,
                contextTags: sug.contextTags ?? [],
                generatedImageUrl: imageKey,
                scheduledFor,
                outfitItems: {
                  create: sug.itemIds.map((clothingItemId) => ({ clothingItemId })),
                },
              },
            }),
          ),
        );
      });

      await this.prisma.weeklyGenerationJob.update({
        where: { id: jobId },
        data: {
          status: WeeklyGenerationStatus.COMPLETED,
          progress: WEEKDAY_COUNT,
          finishedAt: new Date(),
        },
      });

      // TODO: Phase 2 — 여기서 사용자에게 Expo Push Notification 발송
    } catch (e: any) {
      this.logger.error(`weekly job ${jobId} failed: ${e?.message ?? e}`);
      await this.prisma.weeklyGenerationJob.update({
        where: { id: jobId },
        data: {
          status: WeeklyGenerationStatus.FAILED,
          error: String(e?.message ?? e).slice(0, 1000),
          finishedAt: new Date(),
        },
      });
    }
  }

  private async withReadUrls(outfit: OutfitWithItems): Promise<OutfitWithItems> {
    const outfitItems = await Promise.all(
      outfit.outfitItems.map(async (oi) => ({
        ...oi,
        clothingItem: {
          ...oi.clothingItem,
          imageUrl: await this.storage.createReadUrl(oi.clothingItem.imageUrl),
        },
      })),
    );
    const generatedImageUrl = outfit.generatedImageUrl
      ? await this.storage.createReadUrl(outfit.generatedImageUrl)
      : null;
    return { ...outfit, generatedImageUrl, outfitItems };
  }
}

// ===== 날짜 유틸 =====
function getMondayOf(date: Date): Date {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dow = d.getUTCDay();
  const diff = dow === 0 ? -6 : 1 - dow;
  d.setUTCDate(d.getUTCDate() + diff);
  return d;
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setUTCDate(x.getUTCDate() + n);
  return x;
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

async function withRetryOn429<T>(fn: () => Promise<T>, maxRetries: number = 3): Promise<T> {
  let lastErr: any;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (e: any) {
      lastErr = e;
      if (e?.status !== 429) throw e;
      const match = String(e?.message ?? '').match(/try again in (\d+)\s*s/i);
      const waitMs = (match ? Number(match[1]) : 15) * 1000 + 500;
      await sleep(waitMs);
    }
  }
  throw lastErr;
}
