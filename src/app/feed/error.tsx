'use client';

import { useEffect } from 'react';

type Props = { error: Error & { digest?: string }; retry: () => void };

export default function FeedError({ error, retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      role="alert"
      className="flex min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-md border border-white/60 bg-black/10 p-4 text-center lg:rounded-lg lg:border-2"
    >
      <h2 className="font-headline text-3xl font-black">Something went wrong</h2>
      <p>We couldn&rsquo;t load this page.</p>
      <button
        type="button"
        onClick={() => retry()}
        className="cursor-pointer rounded-md border border-white/60 px-4 py-2 font-semibold hover:bg-white/15"
      >
        Try again
      </button>
    </div>
  );
}
