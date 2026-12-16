'use client';
import { useEffect, useState } from 'react';

import { getOpenGraph } from '@/actions/auth/feed';

export type LinkPreview = NonNullable<Awaited<ReturnType<typeof getOpenGraph>>>;

export function useLinkPreview(url: string | null, delay = 600) {
  const [fetching, setFetching] = useState<boolean>(false);
  const [result, setResult] = useState<{ url: string; data: LinkPreview | null } | null>(null);
  const [dismissedUrl, setDismissedUrl] = useState<string | null>(null);

  const dismissed = url !== null && url === dismissedUrl;

  useEffect(() => {
    if (!url || dismissed) return;
    let stale = false;
    const t = setTimeout(async () => {
      setFetching(true);
      const data = await getOpenGraph(url).catch(() => null);
      if (!stale) setResult({ url, data });
      setFetching(false);
    }, delay);
    return () => {
      stale = true;
      clearTimeout(t);
    };
  }, [url, dismissed, delay]);

  // Worked out during render, so no clearing in the effect.
  // If the link is deleted or changed, the old result no longer matches.
  const preview = !dismissed && result?.url === url ? result.data : null;

  return { fetching, preview, dismissed, dismiss: () => setDismissedUrl(url) };
}
