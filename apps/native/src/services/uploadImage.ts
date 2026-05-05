import * as FileSystem from 'expo-file-system/legacy';
import { closetApi } from '@/api/closet';

interface UploadInput {
  uri: string;
  contentType: 'image/jpeg' | 'image/png' | 'image/webp';
}

/**
 * 1) 백엔드에서 presigned upload URL 발급
 * 2) S3에 PUT으로 직접 업로드 (FileSystem.uploadAsync 사용 — RN의 fetch+blob 이슈 회피)
 * 3) imageKey 반환 (이후 POST /clothing 에 전달)
 */
export async function uploadImageToS3({ uri, contentType }: UploadInput): Promise<string> {
  let presigned;
  try {
    presigned = await closetApi.createUploadUrl({ contentType });
    console.log('[upload] presigned issued', { key: presigned.key });
  } catch (e: any) {
    console.log('[upload] presigned failed', e?.message, e?.response?.status, e?.response?.data);
    throw new Error(`백엔드 호출 실패: ${e?.message ?? 'unknown'} (API_BASE_URL 확인)`);
  }

  try {
    const result = await FileSystem.uploadAsync(presigned.uploadUrl, uri, {
      httpMethod: 'PUT',
      uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
      headers: { 'Content-Type': contentType },
    });
    console.log('[upload] s3 PUT result', { status: result.status });

    if (result.status < 200 || result.status >= 300) {
      throw new Error(`S3 업로드 실패 (${result.status}): ${result.body?.slice(0, 200) ?? ''}`);
    }
    return presigned.key;
  } catch (e: any) {
    console.log('[upload] s3 PUT failed', e?.message);
    throw e instanceof Error ? e : new Error(`S3 PUT 실패: ${String(e)}`);
  }
}
