import type { Metadata } from 'next';
import { Inter, Zilla_Slab } from 'next/font/google';
import { cn } from '@/utils/cn';
import Providers from './providers';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter',
});

const zillaSlab = Zilla_Slab({
  subsets: ['latin', 'latin-ext'],
  weight: ['300', '400'],
  variable: '--font-zilla-slab',
});

export const metadata: Metadata = {
  title: 'Bond Register',
};

const RootLayout = ({ children }: LayoutProps<'/'>) => {
  return (
    <html lang="en" className={cn(inter.variable, zillaSlab.variable)}>
      <body className="min-h-screen antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
};

export default RootLayout;
