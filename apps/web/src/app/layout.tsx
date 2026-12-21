import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bond Register',
};

const RootLayout = ({ children }: LayoutProps<'/'>) => (
  <html lang="en">
    <body className="min-h-screen bg-white text-zinc-900 antialiased">
      {children}
    </body>
  </html>
);

export default RootLayout;
