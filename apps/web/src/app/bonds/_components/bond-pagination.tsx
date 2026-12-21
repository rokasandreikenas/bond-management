import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination';
import type { PageSize } from '@/types/bond-list';
import { cn } from '@/utils/cn';
import { pageRange } from '@/utils/page-range';
import PageArrow from './page-arrow';
import PageSizeSelect from './page-size-select';

type BondPaginationProps = {
  page: number;
  size: number;
  total: number;
  count: number;
  hrefFor: (page: number) => string;
  onSizeChange: (size: PageSize) => void;
};

const BondPagination = ({
  page,
  size,
  total,
  count,
  hrefFor,
  onSizeChange,
}: BondPaginationProps) => {
  const lastPage = Math.max(1, Math.ceil(total / size));
  const from = (page - 1) * size + 1;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 text-sm leading-[18px] text-muted-foreground">
      <div className="flex items-center gap-3.5">
        <PageSizeSelect value={size} onChange={onSizeChange} />
        <p>
          {count > 0 ? `${from}–${from + count - 1}` : '0'} of {total}
        </p>
      </div>
      <Pagination className="mx-0 w-auto">
        <PaginationContent className="gap-1.5">
          <PaginationItem>
            <PageArrow
              direction="previous"
              href={page > 1 ? hrefFor(page - 1) : undefined}
            />
          </PaginationItem>
          {pageRange(Math.min(page, lastPage), lastPage).map((item, i) => (
            <PaginationItem key={item === 'gap' ? `gap-${i}` : item}>
              {item === 'gap' ? (
                <PaginationEllipsis className="size-9 text-muted-foreground" />
              ) : (
                <PaginationLink
                  href={hrefFor(item)}
                  scroll={false}
                  prefetch={false}
                  isActive={item === page}
                  aria-label={`Page ${item}`}
                  size="icon-lg"
                  className={cn(
                    'size-9 rounded-md',
                    item === page
                      ? 'font-semibold'
                      : 'font-normal text-foreground',
                  )}
                >
                  {item}
                </PaginationLink>
              )}
            </PaginationItem>
          ))}
          <PaginationItem>
            <PageArrow
              direction="next"
              href={page < lastPage ? hrefFor(page + 1) : undefined}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
};

export default BondPagination;
