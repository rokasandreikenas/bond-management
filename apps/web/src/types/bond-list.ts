import type { BondSortField, BondStatus, SortOrder } from '@bond/contract';

export type PageSize = 10 | 20 | 50;

export type BondListParams = {
  page: number;
  size: PageSize;
  name: string;
  status: BondStatus[];
  sort: BondSortField;
  order: SortOrder;
};

export type SortState = Pick<BondListParams, 'sort' | 'order'>;
