import type { ReactNode } from 'react';

export function Card({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="relative rounded-md bg-white/15 p-4 md:p-6 lg:rounded-xl lg:p-8">
      {children}
    </div>
  );
}

export function MediumCard({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return <div className="relative rounded bg-white/15 p-2 md:p-3 lg:rounded-md">{children}</div>;
}
