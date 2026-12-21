import Link from 'next/link';
import type { ReactNode } from 'react';

const SiteHeader = ({ action }: { action?: ReactNode }) => {
  return (
    <header className="h-21 border-b border-border">
      <div className="mx-auto flex h-full w-full max-w-[1152px] items-center justify-between px-6">
        <Link
          href="/bonds"
          className="text-[30px] leading-9 font-light tracking-[-0.02em]"
        >
          Axiology
        </Link>
        {action}
      </div>
    </header>
  );
};

export default SiteHeader;
