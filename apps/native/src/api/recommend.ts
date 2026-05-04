import { api } from './client';
import type { OutfitSuggestion, RecommendInput } from '@ootd/shared-types';

export type { RecommendInput };

export const recommendApi = {
  suggest: (input: RecommendInput) =>
    api.post<OutfitSuggestion[]>('/recommend', input).then((r) => r.data),
  generateImage: (itemIds: string[]) =>
    api.post<{ url: string }>('/recommend/image', { itemIds }).then((r) => r.data),
};
