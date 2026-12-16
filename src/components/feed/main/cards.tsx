import type { ReactNode } from 'react';

export function Card({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="relative rounded-md bg-white p-4 shadow-xl md:p-6 lg:rounded-xl lg:p-8 dark:bg-zinc-800 dark:shadow-none dark:outline dark:outline-offset-0 dark:outline-white/10">
      {children}
    </div>
  );
}

export function MediumCard({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="relative rounded bg-white p-2 shadow-md md:p-3 lg:rounded-md dark:bg-zinc-800 dark:shadow-none dark:outline dark:outline-offset-0 dark:outline-white/10">
      {children}
    </div>
  );
}
