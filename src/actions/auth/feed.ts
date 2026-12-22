'use server';

import { getDraftPage, getFeedPage } from '@/data/feed/posts';
import { verifySession } from '@/lib/auth/dal';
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
  const { userId } = await verifySession();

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
  const { userId } = await verifySession();
  return getFeedPage(userId);
}

export async function loadMorePosts(cursor: string) {
  const { userId } = await verifySession();
  return getFeedPage(userId, cursor);
}

export async function loadDraftPosts() {
  const { userId } = await verifySession();
  return getDraftPage(userId);
}
