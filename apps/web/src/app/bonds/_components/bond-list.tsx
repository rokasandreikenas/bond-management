'use client';

import type { BondSortField, BondStatus } from '@bond/contract';
import { usePathname } from 'next/navigation';
import { useQueryStates } from 'nuqs';
import { useCallback } from 'react';
import { useBondsQuery } from '@/queries/bonds';
import type { PageSize } from '@/types/bond-list';
import {
  bondListParsers,
  serializeBondListParams,
  toBondListQuery,
} from '@/utils/search-params';
import BondFilters from './bond-filters';
import BondPagination from './bond-pagination';
import BondRow from './bond-row';
import BondTable from './bond-table';
import BondsEmpty from './bonds-empty';
import BondsError from './bonds-error';
import PageOutOfRange from './page-out-of-range';
import SkeletonRows from './skeleton-rows';

const MAX_SKELETON_ROWS = 10;

const BondList = () => {
  const pathname = usePathname();
  const [params, setParams] = useQueryStates(bondListParsers, {
    history: 'push',
  });
  const query = toBondListQuery(params);
  const {
    data: bondList,
    error,
    isPending,
    isPlaceholderData,
    refetch,
    isRefetching,
  } = useBondsQuery(query);

  const setName = useCallback(
    (name: string) => setParams({ name, page: null }),
    [setParams],
  );
  const setStatus = (status: BondStatus[]) => setParams({ status, page: null });
  const setSize = (size: PageSize) => setParams({ size, page: null });
  const clearFilters = () =>
    setParams({ name: null, status: null, page: null });
  const sortBy = (field: BondSortField) =>
    setParams({
      sort: field,
      order: params.sort === field && params.order === 'desc' ? 'asc' : 'desc',
      page: null,
    });
  const hrefFor = (page: number) =>
    serializeBondListParams(pathname, { ...params, page });

  const rows = (() => {
    if (error) {
      return (
        <BondsError
          error={error}
          onRetry={() => refetch()}
          retrying={isRefetching}
        />
      );
    }
    if (isPending) {
      return <SkeletonRows count={Math.min(params.size, MAX_SKELETON_ROWS)} />;
    }
    if (bondList.items.length > 0) {
      return bondList.items.map((bond, i) => (
        <BondRow
          key={bond.id}
          bond={bond}
          rowNumber={(bondList.page - 1) * bondList.size + i + 1}
        />
      ));
    }
    if (bondList.total > 0) {
      return (
        <PageOutOfRange
          page={bondList.page}
          onFirstPage={() => setParams({ page: null })}
        />
      );
    }
    return (
      <BondsEmpty
        filtered={query.name !== undefined || query.status !== undefined}
        onClearFilters={clearFilters}
      />
    );
  })();

  const loaded = bondList && !error ? bondList : undefined;

  return (
    <>
      <BondFilters
        name={params.name}
        onNameChange={setName}
        status={params.status}
        onStatusChange={setStatus}
        total={loaded?.total}
      />
      <BondTable
        sort={params.sort}
        order={params.order}
        onSort={sortBy}
        busy={isPending || isPlaceholderData}
        stale={isPlaceholderData}
      >
        {rows}
      </BondTable>
      {loaded && loaded.total > 0 && (
        <BondPagination
          page={loaded.page}
          size={loaded.size}
          total={loaded.total}
          count={loaded.items.length}
          hrefFor={hrefFor}
          onSizeChange={setSize}
        />
      )}
    </>
  );
};

export default BondList;
