import Link from 'next/link';
import { LuChevronLeft } from 'react-icons/lu';
import PageTitle from '@/components/layout/page-title';

const PageHeading = () => {
  return (
    <div className="flex flex-col gap-3.5">
      <Link
        href="/bonds"
        className="flex w-fit items-center gap-2 text-sm leading-[18px] text-muted-foreground hover:text-foreground"
      >
        <LuChevronLeft aria-hidden className="size-3.5" />
        Bond register
      </Link>
      <PageTitle>Issue new bond</PageTitle>
    </div>
  );
};

export default PageHeading;
