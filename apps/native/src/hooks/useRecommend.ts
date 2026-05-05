// 출근룩(이번주) 컨셉으로 전환되며 아래 두 훅은 현재 사용처가 없음.
// 향후 "오늘만/주말 코디 추천" 같은 기능 확장 시 재활성화 예정 — 의도적으로 보존.
//
// import { useQuery } from '@tanstack/react-query';
// import { recommendApi, RecommendInput } from '@/api/recommend';
//
// export function useRecommend(input: RecommendInput | null) {
//   return useQuery({
//     queryKey: ['recommend', input],
//     queryFn: () => recommendApi.suggest(input!),
//     enabled: !!input,
//     staleTime: 1000 * 60 * 30, // 30분
//   });
// }
//
// export function useClosetMatch(count: number = 3) {
//   return useQuery({
//     queryKey: ['recommend', 'match', count],
//     queryFn: () => recommendApi.match(count),
//     staleTime: 0, // 매번 새로 섞기
//   });
// }
export {};
