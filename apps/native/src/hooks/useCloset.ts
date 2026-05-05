import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { closetApi } from '@/api/closet';
import { Category, CreateClothingInput } from '@/types/clothing';

export function useCloset(category?: Category) {
  return useQuery({
    queryKey: ['closet', category ?? 'all'],
    queryFn: () => closetApi.list(category),
  });
}

export function useClothingItem(id: string) {
  return useQuery({
    queryKey: ['closet', 'item', id],
    queryFn: () => closetApi.get(id),
    enabled: !!id,
  });
}

export function useCreateClothing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateClothingInput) => closetApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['closet'] }),
  });
}

export function useDeleteClothing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => closetApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['closet'] }),
  });
}
