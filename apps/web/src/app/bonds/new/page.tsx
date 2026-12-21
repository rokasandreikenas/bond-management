import type { Metadata } from 'next';
import SiteHeader from '@/components/layout/site-header';
import CreateBondForm from './_components/create-bond-form';

export const metadata: Metadata = {
  title: 'Issue new bond · Axiology',
};

const NewBondPage = () => {
  return (
    <>
      <SiteHeader />
      <CreateBondForm />
    </>
  );
};

export default NewBondPage;
