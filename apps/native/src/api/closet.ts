import { api } from './client';
import { ClothingItem, Category } from '@/types/clothing';

export const closetApi = {
  list: (category?: Category) =>
    api
      .get<ClothingItem[]>('/clothing', { params: { category } })
      .then((r) => r.data),

  get: (id: string) =>
    api.get<ClothingItem>(`/clothing/${id}`).then((r) => r.data),

  create: (formData: FormData) =>
    api
      .post<ClothingItem>('/clothing', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),

  remove: (id: string) =>
    api.delete<void>(`/clothing/${id}`).then((r) => r.data),
};
