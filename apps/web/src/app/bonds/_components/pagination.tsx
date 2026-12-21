'use client';

import { useId } from 'react';
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@/components/icons';
import { pageRange } from '../_lib/page-range';
import { PAGE_SIZES, type PageSize } from '../_lib/search-params';

const square =
  'flex size-9 shrink-0 items-center justify-center rounded-lg text-sm leading-[18px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const arrow = `${square} border border-border hover:bg-surface disabled:border-transparent disabled:opacity-35 disabled:hover:bg-transparent`;

type PaginationProps = {
  page: number;
  size: number;
  total: number;
  count: number;
  onPageChange: (page: number) => void;
  onSizeChange: (size: PageSize) => void;
};

export const Pagination = ({
  page,
  size,
  total,
  count,
  onPageChange,
  onSizeChange,
}: PaginationProps) => {
  const sizeId = useId();
  const lastPage = Math.max(1, Math.ceil(total / size));
  const from = (page - 1) * size + 1;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-2.5 text-sm leading-[18px] text-muted">
        <label htmlFor={sizeId}>Rows per page</label>
        <div className="relative">
          <select
            id={sizeId}
            value={size}
            onChange={(event) => {
              const next = PAGE_SIZES.find(
                (option) => String(option) === event.target.value,
              );
              if (next) onSizeChange(next);
            }}
            className="h-9 appearance-none rounded-lg border border-border bg-bg pr-8 pl-3.5 text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {PAGE_SIZES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2" />
        </div>
        <p className="pl-3.5">
          {count > 0 ? `${from}–${from + count - 1}` : '0'} of {total}
        </p>
      </div>

      <nav aria-label="Pagination" className="flex items-center gap-1.5">
        <button
          type="button"
          className={arrow}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeftIcon />
        </button>
        {pageRange(Math.min(page, lastPage), lastPage).map((item, i) =>
          item === 'gap' ? (
            <span
              key={`gap-${i}`}
              aria-hidden
              className={`${square} text-muted`}
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-label={`Page ${item}`}
              aria-current={item === page ? 'page' : undefined}
              className={`${square} ${
                item === page
                  ? 'bg-primary font-semibold text-white'
                  : 'text-text hover:bg-surface'
              }`}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          className={arrow}
          disabled={page >= lastPage}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRightIcon />
        </button>
      </nav>
    </div>
  );
};
