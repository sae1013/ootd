import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import * as crypto from 'crypto';

export interface PresignedUpload {
  uploadUrl: string;
  key: string;
  publicUrl: string;
  expiresIn: number;
}

const ALLOWED_CONTENT_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const PRESIGN_PUT_EXPIRES_IN_SECONDS = 60 * 5;
const PRESIGN_GET_EXPIRES_IN_SECONDS = 60 * 60;

@Injectable()
export class StorageService {
  private client?: S3Client;
  private bucket?: string;
  private publicBaseUrl?: string;

  constructor(private readonly config: ConfigService) {}

  async createUploadUrl(contentType: string): Promise<PresignedUpload> {
    if (!ALLOWED_CONTENT_TYPES.has(contentType)) {
      throw new BadRequestException(
        `지원하지 않는 contentType: ${contentType}. 허용: ${[...ALLOWED_CONTENT_TYPES].join(', ')}`,
      );
    }

    const { client, bucket } = this.getS3();

    const ext = contentType.split('/')[1].replace('jpeg', 'jpg');
    const key = `ootd/clothing/${crypto.randomUUID()}.${ext}`;

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(client, command, {
      expiresIn: PRESIGN_PUT_EXPIRES_IN_SECONDS,
    });

    return {
      uploadUrl,
      key,
      publicUrl: this.toPublicUrl(key),
      expiresIn: PRESIGN_PUT_EXPIRES_IN_SECONDS,
    };
  }

  /** 비공개 버킷 객체에 대한 단기 GET URL — 클라이언트 표시용 */
  async createReadUrl(key: string, expiresIn: number = PRESIGN_GET_EXPIRES_IN_SECONDS): Promise<string> {
    const { client, bucket } = this.getS3();
    const command = new GetObjectCommand({ Bucket: bucket, Key: key });
    return getSignedUrl(client, command, { expiresIn });
  }

  /** 임의 바이트를 S3에 직접 업로드 (서버에서 만든 파일용). key는 호출자가 결정. */
  async uploadBytes(key: string, bytes: Buffer, contentType: string): Promise<void> {
    const { client, bucket } = this.getS3();
    await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: bytes, ContentType: contentType }));
  }

  /** prefix + uuid 조합으로 새 key 생성 */
  newKey(prefix: string, ext: string): string {
    return `${prefix.replace(/\/$/, '')}/${crypto.randomUUID()}.${ext}`;
  }

  /** S3에서 객체 바이트를 받아 base64 data URL로 변환 — OpenAI Vision 등 fetch 이슈가 있는 호출용 */
  async fetchAsDataUrl(key: string): Promise<string> {
    const { bytes, contentType } = await this.fetchBytes(key);
    const b64 = Buffer.from(bytes).toString('base64');
    return `data:${contentType};base64,${b64}`;
  }

  /** S3에서 객체 바이트를 그대로 반환 — images.edit 등 binary upload용 */
  async fetchBytes(key: string): Promise<{ bytes: Uint8Array; contentType: string }> {
    const { client, bucket } = this.getS3();
    const res = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    const body = res.Body as { transformToByteArray: () => Promise<Uint8Array> } | undefined;
    if (!body) throw new InternalServerErrorException('S3 객체 본문이 비어있어요');
    const bytes = await body.transformToByteArray();
    const contentType = res.ContentType ?? 'image/jpeg';
    return { bytes, contentType };
  }

  toPublicUrl(key: string): string {
    const base = this.getPublicBaseUrl();
    return `${base.replace(/\/$/, '')}/${key}`;
  }

  private getS3(): { client: S3Client; bucket: string } {
    if (!this.client || !this.bucket) {
      const bucket = this.config.get<string>('storage.s3.bucket');
      const region = this.config.get<string>('storage.s3.region');
      if (!bucket || !region) {
        throw new InternalServerErrorException('S3_BUCKET, S3_REGION 환경변수가 설정되지 않았습니다.');
      }
      const endpoint = this.config.get<string>('storage.s3.endpoint') || undefined;
      const accessKey = this.config.get<string>('storage.s3.accessKey');
      const secretKey = this.config.get<string>('storage.s3.secretKey');

      this.client = new S3Client({
        region,
        // SDK v3가 GET/PUT 요청에 자동 추가하는 x-amz-checksum-mode 파라미터를 끔 — OpenAI가 fetch 시 400을 뱉는 케이스 회피
        requestChecksumCalculation: 'WHEN_REQUIRED',
        responseChecksumValidation: 'WHEN_REQUIRED',
        ...(endpoint && { endpoint, forcePathStyle: true }),
        ...(accessKey && secretKey && {
          credentials: { accessKeyId: accessKey, secretAccessKey: secretKey },
        }),
      });
      this.bucket = bucket;
    }
    return { client: this.client, bucket: this.bucket };
  }

  private getPublicBaseUrl(): string {
    if (this.publicBaseUrl) return this.publicBaseUrl;

    const explicit = this.config.get<string>('storage.publicBaseUrl');
    if (explicit) {
      this.publicBaseUrl = explicit;
      return explicit;
    }
    const bucket = this.config.get<string>('storage.s3.bucket');
    const region = this.config.get<string>('storage.s3.region');
    const endpoint = this.config.get<string>('storage.s3.endpoint');
    if (!bucket || !region) {
      throw new InternalServerErrorException('S3_BUCKET, S3_REGION 환경변수가 설정되지 않았습니다.');
    }
    this.publicBaseUrl = endpoint
      ? `${endpoint.replace(/\/$/, '')}/${bucket}`
      : `https://${bucket}.s3.${region}.amazonaws.com`;
    return this.publicBaseUrl;
  }
}
