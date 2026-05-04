import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOutfitDto } from './dto/create-outfit.dto';

@Injectable()
export class OutfitsService {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.outfit.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        outfitItems: { include: { clothingItem: true } },
      },
    });
  }

  async findOne(userId: string, id: string) {
    const outfit = await this.prisma.outfit.findFirst({
      where: { id, userId },
      include: {
        outfitItems: { include: { clothingItem: true } },
      },
    });
    if (!outfit) throw new NotFoundException('코디를 찾을 수 없어요');
    return outfit;
  }

  create(userId: string, dto: CreateOutfitDto) {
    return this.prisma.outfit.create({
      data: {
        userId,
        title: dto.title,
        description: dto.description,
        contextTags: dto.contextTags ?? [],
        generatedImageUrl: dto.generatedImageUrl,
        outfitItems: {
          create: dto.itemIds.map((clothingItemId) => ({ clothingItemId })),
        },
      },
      include: {
        outfitItems: { include: { clothingItem: true } },
      },
    });
  }

  async toggleBookmark(userId: string, id: string) {
    const outfit = await this.findOne(userId, id);
    return this.prisma.outfit.update({
      where: { id: outfit.id },
      data: { isBookmarked: !outfit.isBookmarked },
    });
  }

  /** "이 코디 입기" — 캘린더에 오늘 날짜로 기록 */
  async wear(userId: string, id: string, date?: Date) {
    await this.findOne(userId, id);
    return this.prisma.outfit.update({
      where: { id },
      data: { wornAt: date ?? new Date() },
    });
  }

  byDateRange(userId: string, from: Date, to: Date) {
    return this.prisma.outfit.findMany({
      where: { userId, wornAt: { gte: from, lte: to } },
      orderBy: { wornAt: 'asc' },
      include: {
        outfitItems: { include: { clothingItem: true } },
      },
    });
  }
}
