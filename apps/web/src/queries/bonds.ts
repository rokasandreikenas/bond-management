import type { BondListQuery } from '@bond/contract';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { listBonds } from '@/api/bonds';

export const bondKeys = {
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
