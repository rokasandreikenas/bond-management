'use client';

import type { BondSortField, BondStatus } from '@bond/contract';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useQueryStates } from 'nuqs';
import { useCallback, type ReactNode } from 'react';
import { ApiError, fetchBonds } from '@/lib/api';
import { bondListParsers, toBondListQuery } from '../_lib/search-params';
import { NameSearch, StatusFilter } from './bond-filters';
import { BondRow, BondTable, MessageRow, SkeletonRows } from './bond-table';
import { Pagination } from './pagination';

const MAX_SKELETON_ROWS = 10;

const button =
  'rounded-full border border-border px-5 py-2 text-sm leading-[18px] font-medium hover:border-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const FilterBar = ({
  filters,
  results,
}: {
  filters: ReactNode;
  results?: ReactNode;
}) => (
  <div className="flex flex-wrap items-center gap-3">
    {filters}
    <p aria-live="polite" className="ml-auto text-sm leading-[18px] text-muted">
      {results}
    </p>
  </div>
);

const errorDetail = (error: Error) => {
  if (!(error instanceof ApiError)) {
    return 'The server could not be reached. Check your connection and try again.';
  }
  const fieldErrors = error.body?.errors ?? [];
  if (fieldErrors.length > 0) {
    return fieldErrors.map((e) => `${e.path}: ${e.message}`).join(' · ');
  }
  return error.status >= 500
    ? `The server ran into a problem (${error.status}).`
    : error.message;
};

/** Shown while the client reads the URL; matches the loaded layout so nothing jumps. */
export const BondListFallback = () => (
  <>
    <FilterBar
      filters={
        <>
          <NameSearch value="" onChange={() => {}} disabled />
          <StatusFilter value={[]} onChange={() => {}} disabled />
        </>
      }
    />
    <BondTable sort="issuedAt" order="desc" busy>
      <SkeletonRows count={MAX_SKELETON_ROWS} />
    </BondTable>
  </>
);

export const BondList = () => {
  const [params, setParams] = useQueryStates(bondListParsers, {
    history: 'push',
  });
  const query = toBondListQuery(params);

  const { data, error, isPending, isPlaceholderData, refetch, isRefetching } =
    useQuery({
      queryKey: ['bonds', query],
      queryFn: ({ signal }) => fetchBonds(query, signal),
      placeholderData: keepPreviousData,
    });

  const setName = useCallback(
    (name: string) => void setParams({ name, page: null }),
    [setParams],
  );
  const setStatus = (status: BondStatus[]) =>
    void setParams({ status, page: null });
  const clearFilters = () =>
    void setParams({ name: null, status: null, page: null });
  const sortBy = (field: BondSortField) =>
    void setParams({
      sort: field,
      order: params.sort === field && params.order === 'desc' ? 'asc' : 'desc',
      page: null,
    });

  const hasFilters = query.name !== undefined || query.status !== undefined;

  const body = (() => {
    if (error) {
      return (
        <MessageRow alert>
          <p className="text-[15px] font-medium">Couldn’t load bonds</p>
          <p className="max-w-md text-sm text-muted">{errorDetail(error)}</p>
          <button
            type="button"
            className={`${button} mt-2`}
            onClick={() => void refetch()}
            disabled={isRefetching}
          >
            {isRefetching ? 'Retrying…' : 'Retry'}
          </button>
        </MessageRow>
      );
    }
    if (isPending) {
      return <SkeletonRows count={Math.min(params.size, MAX_SKELETON_ROWS)} />;
    }
    if (data.items.length === 0) {
      if (data.total > 0) {
        return (
          <MessageRow>
            <p className="text-[15px] font-medium">
              Page {data.page} is past the last page
            </p>
            <button
              type="button"
              className={button}
              onClick={() => void setParams({ page: null })}
            >
              Go to the first page
            </button>
          </MessageRow>
        );
      }
      return hasFilters ? (
        <MessageRow>
          <p className="text-[15px] font-medium">
            No bonds match these filters
          </p>
          <p className="text-sm text-muted">
            Try a different name or include more statuses.
          </p>
          <button
            type="button"
            className={`${button} mt-2`}
            onClick={clearFilters}
          >
            Clear filters
          </button>
        </MessageRow>
      ) : (
        <MessageRow>
          <p className="text-[15px] font-medium">No bonds yet</p>
          <Link href="/bonds/new" className={`${button} mt-2`}>
            Issue the first bond
          </Link>
        </MessageRow>
      );
    }
    return data.items.map((bond, i) => (
      <BondRow
        key={bond.id}
        bond={bond}
        rowNumber={(data.page - 1) * data.size + i + 1}
      />
    ));
  })();

  return (
    <>
      <FilterBar
        filters={
          <>
            <NameSearch value={params.name} onChange={setName} />
            <StatusFilter value={params.status} onChange={setStatus} />
          </>
        }
        results={
          data && !error
            ? `${data.total} ${data.total === 1 ? 'result' : 'results'}`
            : undefined
        }
      />
      <BondTable
        sort={params.sort}
        order={params.order}
        onSort={sortBy}
        busy={isPending || isPlaceholderData}
        stale={isPlaceholderData}
      >
        {body}
      </BondTable>
      {data && !error && data.total > 0 && (
        <Pagination
          page={data.page}
          size={data.size}
          total={data.total}
          count={data.items.length}
          onPageChange={(page) => void setParams({ page })}
          onSizeChange={(size) => void setParams({ size, page: null })}
        />
      )}
    </>
  );
};
