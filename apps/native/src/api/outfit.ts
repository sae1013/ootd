import { api } from './client';
import type { Outfit, CreateOutfitInput, WeeklyGenerationJob } from '@ootd/shared-types';

export type { CreateOutfitInput, WeeklyGenerationJob };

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
  // 이번주 출근룩 (월~금 5장)
  getWeekly: () => api.get<Outfit[]>('/outfits/weekly').then((r) => r.data),
  // 비동기 시작 — 즉시 jobId 반환, 백엔드 백그라운드에서 5장 생성
  startWeekly: () =>
    api.post<WeeklyGenerationJob>('/outfits/weekly').then((r) => r.data),
  // 진행 중 또는 가장 최근 job 1건 (없으면 null)
  getWeeklyJob: () =>
    api.get<WeeklyGenerationJob | null>('/outfits/weekly/job').then((r) => r.data),
};
