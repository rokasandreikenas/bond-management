import type { ReactNode } from 'react';

const PageTitle = ({ children }: { children: ReactNode }) => {
  return (
    <h1 className="font-display text-[56px] leading-[60px] font-light tracking-[-0.015em]">
      {children}
    </h1>
  );
};

export default PageTitle;
