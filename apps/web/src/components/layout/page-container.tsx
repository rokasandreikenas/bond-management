import type { ReactNode } from 'react';

const PageContainer = ({ children }: { children: ReactNode }) => {
  return (
    <main className="mx-auto flex w-full max-w-[1152px] flex-col gap-8 px-6 pt-14 pb-16">
      {children}
    </main>
  );
};

export default PageContainer;
