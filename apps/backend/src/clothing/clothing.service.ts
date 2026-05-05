import { Injectable, NotFoundException } from '@nestjs/common';
import { Category, ClothingItem, Season } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { OpenAIService } from '../openai/openai.service';
import { StorageService } from '../storage/storage.service';
import { CreateClothingDto } from './dto/create-clothing.dto';
import { CreateUploadUrlDto } from './dto/create-upload-url.dto';

/**
 * NOTE: 현재 DB의 `imageUrl` 컬럼에는 S3 object **key** (예: `ootd/clothing/abc.jpg`)만 저장됩니다.
 * 응답 시 presigned GET URL로 변환해서 클라이언트에 내려보냅니다.
 * 향후 컬럼명을 `imageKey`로 마이그레이션하는 것이 깔끔합니다.
 */
@Injectable()
export class ClothingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly openai: OpenAIService,
    private readonly storage: StorageService,
  ) {}

  async list(userId: string, category?: Category) {
    const items = await this.prisma.clothingItem.findMany({
      where: { userId, ...(category && { category }) },
      orderBy: { createdAt: 'desc' },
    });
    return Promise.all(items.map((i) => this.withReadUrl(i)));
  }

  async findOne(userId: string, id: string) {
    const item = await this.prisma.clothingItem.findFirst({
      where: { id, userId },
    });
    if (!item) throw new NotFoundException('옷을 찾을 수 없어요');
    return this.withReadUrl(item);
  }

  createUploadUrl(dto: CreateUploadUrlDto) {
    return this.storage.createUploadUrl(dto.contentType);
  }

  /**
   * 옷 등록 흐름:
   * 1) 클라가 /upload-url 로 받은 presigned URL에 직접 PUT
   * 2) 업로드 완료 후 본 엔드포인트로 imageKey 전달
   * 3) presigned GET URL을 OpenAI Vision에 넘겨 메타데이터 추출
   * 4) DB에 key 저장 → 응답엔 presigned GET URL로 변환
   */
  async create(userId: string, dto: CreateClothingDto) {
    // S3 presigned URL을 OpenAI가 fetch 못 하는 케이스 회피 — 백엔드가 받아 base64 data URL로 임베드
    const dataUrl = await this.storage.fetchAsDataUrl(dto.imageKey);
    const analyzed = await this.openai.analyzeClothing(dataUrl);

    const item = await this.prisma.clothingItem.create({
      data: {
        userId,
        imageUrl: dto.imageKey,
        name: dto.name ?? analyzed.name ?? '이름 없음',
        category: dto.category ?? analyzed.category ?? 'TOP',
        subCategory: dto.subCategory ?? analyzed.subCategory ?? null,
        color: dto.color ?? analyzed.color ?? null,
        season: (dto.season ?? analyzed.season ?? 'ALL') as Season,
        moodTags: dto.moodTags ?? analyzed.moodTags ?? [],
      },
    });
    return this.withReadUrl(item);
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    return this.prisma.clothingItem.delete({ where: { id } });
  }

  /** DB에는 key만 저장 — 응답 직전 presigned GET URL로 변환 */
  private async withReadUrl(item: ClothingItem) {
    const imageUrl = await this.storage.createReadUrl(item.imageUrl);
    return { ...item, imageUrl };
  }
}
