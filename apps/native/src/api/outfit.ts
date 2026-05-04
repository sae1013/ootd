import { api } from './client';
import type { Outfit, CreateOutfitInput } from '@ootd/shared-types';

export type { CreateOutfitInput };

export const outfitApi = {
  list: () => api.get<Outfit[]>('/outfits').then((r) => r.data),
  get: (id: string) => api.get<Outfit>(`/outfits/${id}`).then((r) => r.data),
  create: (input: CreateOutfitInput) =>
    api.post<Outfit>('/outfits', input).then((r) => r.data),
  toggleBookmark: (id: string) =>
    api.patch<Outfit>(`/outfits/${id}/bookmark`).then((r) => r.data),
  wear: (id: string) => api.patch<Outfit>(`/outfits/${id}/wear`).then((r) => r.data),
  byDateRange: (from: string, to: string) =>
    api
      .get<Outfit[]>('/outfits/calendar', { params: { from, to } })
      .then((r) => r.data),
};
