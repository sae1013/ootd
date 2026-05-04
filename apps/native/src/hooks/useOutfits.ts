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
