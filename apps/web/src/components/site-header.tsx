import Link from 'next/link';
import type { ReactNode } from 'react';

export const SiteHeader = ({ action }: { action?: ReactNode }) => (
  <header className="border-b border-border">
    <div className="mx-auto flex h-21 w-full max-w-[1152px] items-center justify-between px-6">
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

export const PageContainer = ({ children }: { children: ReactNode }) => (
  <main className="mx-auto flex w-full max-w-[1152px] flex-col gap-8 px-6 pt-14 pb-16">
    {children}
  </main>
);
