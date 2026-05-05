import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { outfitApi, CreateOutfitInput } from '@/api/outfit';

export function useOutfits() {
  return useQuery({
    queryKey: ['outfits'],
    queryFn: outfitApi.list,
  });
}

export function useOutfit(id: string) {
  return useQuery({
    queryKey: ['outfits', id],
    queryFn: () => outfitApi.get(id),
    enabled: !!id,
  });
}

export function useCreateOutfit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateOutfitInput) => outfitApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['outfits'] }),
  });
}

export function useWearOutfit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => outfitApi.wear(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['outfits'] }),
  });
}

export function useWeeklyOutfits() {
  return useQuery({
    queryKey: ['outfits', 'weekly'],
    queryFn: outfitApi.getWeekly,
  });
}

/**
 * job 상태 폴링 — 진행률 표시용. 이전 무한폴링 사고 재발 방지를 위한 다중 안전망:
 * 1) PENDING/RUNNING 일 때만 5초 간격
 * 2) 종료(COMPLETED/FAILED)/null 이면 즉시 중단
 * 3) job.createdAt 기준 **16분 경과 시 강제 중단** (백엔드 stale 15분과 정렬)
 * 4) 백그라운드/앱 비포커스에선 폴링 안 함
 */
const MAX_POLL_AGE_MS = 16 * 60 * 1000;

export function useWeeklyJob() {
  return useQuery({
    queryKey: ['outfits', 'weekly', 'job'],
    queryFn: outfitApi.getWeeklyJob,
    refetchInterval: (q) => {
      const j = q.state.data;
      if (!j) return false;
      if (j.status !== 'PENDING' && j.status !== 'RUNNING') return false;
      const ageMs = Date.now() - new Date(j.createdAt).getTime();
      if (ageMs > MAX_POLL_AGE_MS) return false;
      return 5000;
    },
    refetchIntervalInBackground: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
}

export function useStartWeeklyGeneration() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => outfitApi.startWeekly(),
    onSuccess: (job) => {
      // 새로 생성된 job(또는 기존 활성 job) 데이터를 즉시 캐시에 주입 → 0/5 가 바로 표시됨
      qc.setQueryData(['outfits', 'weekly', 'job'], job);
    },
  });
}
