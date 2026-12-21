import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { Button } from '@/components/ui/button';
import { PaginationLink } from '@/components/ui/pagination';

type PageArrowProps = {
  direction: 'previous' | 'next';
  href?: string;
};

const PageArrow = ({ direction, href }: PageArrowProps) => {
  const label = direction === 'previous' ? 'Previous page' : 'Next page';
  const Icon = direction === 'previous' ? LuChevronLeft : LuChevronRight;
  const icon = <Icon aria-hidden className="size-3.5" />;

  return href ? (
    <PaginationLink
      href={href}
      scroll={false}
      prefetch={false}
      aria-label={label}
      size="icon-lg"
      className="size-9 rounded-md border-border"
    >
      {icon}
    </PaginationLink>
  ) : (
    <Button
      variant="ghost"
      size="icon-lg"
      disabled
      aria-label={label}
      className="size-9 rounded-md disabled:opacity-35"
    >
      {icon}
    </Button>
  );
};

export default PageArrow;
