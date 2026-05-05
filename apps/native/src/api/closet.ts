import { api } from './client';
import {
  ClothingItem,
  Category,
  CreateClothingInput,
  CreateUploadUrlInput,
  PresignedUpload,
} from '@/types/clothing';

export const closetApi = {
  list: (category?: Category) =>
    api
      .get<ClothingItem[]>('/clothing', { params: { category } })
      .then((r) => r.data),

  get: (id: string) =>
    api.get<ClothingItem>(`/clothing/${id}`).then((r) => r.data),

  createUploadUrl: (input: CreateUploadUrlInput) =>
    api
      .post<PresignedUpload>('/clothing/upload-url', input)
      .then((r) => r.data),

  create: (input: CreateClothingInput) =>
    api.post<ClothingItem>('/clothing', input).then((r) => r.data),

  remove: (id: string) =>
    api.delete<void>(`/clothing/${id}`).then((r) => r.data),
};
