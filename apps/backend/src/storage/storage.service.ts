import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as crypto from 'crypto';
import sharp from 'sharp';

@Injectable()
export class StorageService {
  private readonly driver: string;
  private readonly localPath: string;
  private readonly publicBaseUrl: string;

  constructor(config: ConfigService) {
    this.driver = config.get<string>('storage.driver') ?? 'local';
    this.localPath = config.get<string>('storage.localPath') ?? './uploads';
    this.publicBaseUrl =
      config.get<string>('storage.publicBaseUrl') ?? 'http://localhost:8000/uploads';
  }

  /**
   * 이미지 업로드:
   * 1) 1024px 리사이즈 + JPEG 80% 압축
   * 2) 로컬 또는 S3에 저장
   * 3) 공개 URL 반환
   */
  async upload(file: Express.Multer.File): Promise<string> {
    const buffer = await sharp(file.buffer)
      .resize(1024, 1024, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();

    const filename = `${crypto.randomUUID()}.jpg`;

    if (this.driver === 'local') {
      await fs.mkdir(this.localPath, { recursive: true });
      await fs.writeFile(path.join(this.localPath, filename), buffer);
      return `${this.publicBaseUrl}/${filename}`;
    }

    // TODO: S3 driver
    throw new Error(`Unsupported storage driver: ${this.driver}`);
  }
}
