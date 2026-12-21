import type { Metadata } from 'next';
import { Suspense } from 'react';
import PageContainer from '@/components/layout/page-container';
import SiteHeader from '@/components/layout/site-header';
import BondList from './_components/bond-list';
import BondListFallback from './_components/bond-list-fallback';
import IssueBondLink from './_components/issue-bond-link';

export const metadata: Metadata = {
  title: 'Bond register · Axiology',
};

const BondsPage = () => {
  return (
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
};

export default BondsPage;
