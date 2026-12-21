import type { Metadata } from 'next';
import { Suspense } from 'react';
import PageContainer from '@/components/layout/page-container';
import PageTitle from '@/components/layout/page-title';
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
        <PageTitle>Bond register</PageTitle>
        {/* The list reads its state from the URL, which only exists at request time. */}
        <Suspense fallback={<BondListFallback />}>
          <BondList />
        </Suspense>
      </PageContainer>
    </>
  );
};

export default BondsPage;
