import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import AuthProvider from '@/components/AuthProvider';
import Shell from '@/components/Shell';

const font = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '700', '800'] });

export const metadata: Metadata = {
  title: 'TibaBook Hospital Portal',
  description: 'Hospital portal for TibaBook.',
  icons: { icon: '/logo.jpg' },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={font.className}>
        <AuthProvider><Shell>{children}</Shell></AuthProvider>
      </body>
    </html>
  );
}
