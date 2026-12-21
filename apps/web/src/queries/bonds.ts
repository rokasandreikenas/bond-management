import type { BondListQuery } from '@bond/contract';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { createBond, listBonds } from '@/api/bonds';

const bondKeys = {
  all: ['bonds'] as const,
  lists: () => [...bondKeys.all, 'list'] as const,
  list: (query: BondListQuery) => [...bondKeys.lists(), query] as const,
};

export const useBondsQuery = (query: BondListQuery) =>
  useQuery({
    queryKey: bondKeys.list(query),
    queryFn: ({ signal }) => listBonds(query, signal),
    placeholderData: keepPreviousData,
  });

export const useCreateBondMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBond,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: bondKeys.lists() }),
  });
};
