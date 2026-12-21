import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowDownRightIcon } from '@/components/icons';
import { PageContainer, SiteHeader } from '@/components/site-header';
import { BondList, BondListFallback } from './_components/bond-list';

export const metadata: Metadata = {
  title: 'Bond register · Axiology',
};

const IssueBondLink = () => (
  <Link
    href="/bonds/new"
    className="flex h-11 shrink-0 items-center gap-2.5 rounded-full border-[1.5px] border-primary px-4 whitespace-nowrap sm:px-6 font-display text-[15px] leading-[18px] tracking-[0.04em] uppercase transition-colors hover:bg-primary-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
  >
    Issue new bond
    <ArrowDownRightIcon />
  </Link>
);

const BondsPage = () => (
  <>
    <SiteHeader action={<IssueBondLink />} />
    <PageContainer>
      <h1 className="font-display text-[56px] leading-[60px] font-light tracking-[-0.015em]">
        Bond register
      </h1>
      {/* The list reads its state from the URL, which only exists at request time. */}
      <Suspense fallback={<BondListFallback />}>
        <BondList />
      </Suspense>
    </PageContainer>
  </>
);

export default BondsPage;
