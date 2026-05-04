import { useQuery } from '@tanstack/react-query';
import { recommendApi, RecommendInput } from '@/api/recommend';

export function useRecommend(input: RecommendInput | null) {
  return useQuery({
    queryKey: ['recommend', input],
    queryFn: () => recommendApi.suggest(input!),
    enabled: !!input,
    staleTime: 1000 * 60 * 30, // 30분
  });
}
