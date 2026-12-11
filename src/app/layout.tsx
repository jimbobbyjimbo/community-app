import { ClerkProvider } from '@clerk/nextjs';

import '@/styles/app.css';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';

import { ToastProvider } from '@/lib/providers/toast-provider';

export const metadata: Metadata = {
  title: 'The Plankton Project Community',
  description: 'A place where citizen scientists can come together',
};

const sourceSans = localFont({
  src: '../fonts/source-sans.woff2',
  display: 'swap',
  variable: '--font-source-sans',
});

const recursive = localFont({
  src: '../fonts/recursive.woff2',
  display: 'swap',
  variable: '--font-recursive',
});

const nunito = localFont({
  src: '../fonts/nunito.woff2',
  display: 'swap',
  variable: '--font-nunito',
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${sourceSans.variable} ${recursive.variable} ${nunito.variable}`}
      suppressHydrationWarning
    >
      <body className="flex bg-linear-to-r from-zinc-50 via-zinc-200 to-zinc-50 font-sans text-zinc-800 dark:from-zinc-900 dark:via-zinc-950 dark:to-zinc-900 dark:text-zinc-200">
        <ClerkProvider waitlistUrl="/">
          <ToastProvider>
            <div className="isolate flex max-h-screen w-full flex-col overflow-hidden">
              <div className="flex-1">{children}</div>
            </div>
          </ToastProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
