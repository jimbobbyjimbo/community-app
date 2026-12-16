'use server';

import { getFeedPage } from '@/data/feed/posts';
import { requireUserId } from '@/lib/auth/guards';
import { readCapped, safeFetch } from '@/lib/auth/safe-fetch';
import { OgMetadata, parseOpenGraph } from '@/utils/metadata';

function clean(og: OgMetadata, pageUrl: string): OgMetadata {
  let image: string | undefined;
  try {
    const u = og.image ? new URL(og.image, pageUrl) : undefined;
    if (u && (u.protocol === 'https:' || u.protocol === 'http:')) image = u.href;
  } catch {}
  return {
    title: og.title?.slice(0, 200),
    description: og.description?.slice(0, 300),
    siteName: og.siteName?.slice(0, 100),
    url: pageUrl, // the final URL after redirects, not the page's own (spoofable) og:url
    image,
  };
}

export async function getOpenGraph(input: string): Promise<OgMetadata | null> {
  const userId = await requireUserId();

  if (!userId) throw new Error('No authenticated user found.');

  try {
    const fetched = await safeFetch(input, 'text/html');
    if (!fetched?.res.headers.get('content-type')?.includes('text/html')) return null;

    const { buf } = await readCapped(fetched.res, 512_000);
    const html = new TextDecoder().decode(buf);
    return clean(parseOpenGraph(html, fetched.url), fetched.url);
  } catch (err) {
    console.warn(err);
    return null;
  }
}

export async function loadInitialPosts() {
  return getFeedPage(await requireUserId());
}

export async function loadMorePosts(cursor: string) {
  return getFeedPage(await requireUserId(), cursor);
}
