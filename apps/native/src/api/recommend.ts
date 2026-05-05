import { api } from './client';
import type { GeneratedOutfitImage, OutfitSuggestion, RecommendInput } from '@ootd/shared-types';

export type { RecommendInput };

export const recommendApi = {
  // suggest/match 는 출근룩 컨셉 전환으로 현재 사용처 없음 — 보존.
  // 향후 "오늘만/주말 등 임시 추천" 기능 확장 시 재사용.
  // suggest: (input: RecommendInput) =>
  //   api.post<OutfitSuggestion[]>('/recommend', input).then((r) => r.data),
  // match: (count: number = 3) =>
  //   api.post<OutfitSuggestion[]>('/recommend/match', { count }).then((r) => r.data),
  generateImage: (itemIds: string[]) =>
    api
      .post<GeneratedOutfitImage>('/recommend/image', { itemIds }, { timeout: 180_000 })
      .then((r) => r.data),
};
