import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bond Register',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-zinc-900 antialiased">
        {children}
      </body>
    </html>
  );
}
