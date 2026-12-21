import type {
  BondListQuery,
  BondListResponse,
  BondWithCouponsDto,
  CreateBond,
} from '@bond/contract';
import { apiClient } from './client';

export const listBonds = async (query: BondListQuery, signal?: AbortSignal) => {
  const { data } = await apiClient.get<BondListResponse>('/bonds', {
    // The API takes the statuses comma-separated; axios would send `status[]=…`.
    params: { ...query, status: query.status?.join(',') },
    signal,
  });
  return data;
};

export const createBond = async (input: CreateBond) => {
  const { data } = await apiClient.post<BondWithCouponsDto>('/bonds', input);
  return data;
};
