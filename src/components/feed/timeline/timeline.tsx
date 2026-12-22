// components/feed/timeline.tsx
'use client';
import { useEffect, useRef, useState, useTransition } from 'react';

import { loadMorePosts } from '@/actions/auth/feed';
import { Postcard } from '@/components/feed/timeline/postcard';
import type { FeedPost } from '@/data/feed/posts';

import { useOptimisticPosts } from './optimistic-posts';
import { PendingPostcard } from './pending-postcard';

export function Timeline({
  initialPosts,
  initialCursor,
}: {
  initialPosts: FeedPost[];
  initialCursor: string | null;
}) {
  const [posts, setPosts] = useState(initialPosts);
  const [cursor, setCursor] = useState(initialCursor);
  const [pending, startTransition] = useTransition();
  const sentinel = useRef<HTMLDivElement>(null);

  const optimistic = useOptimisticPosts();

  const [syncedPosts, setSyncedPosts] = useState(initialPosts);
  if (syncedPosts !== initialPosts) {
    setSyncedPosts(initialPosts);
    setPosts(initialPosts);
    setCursor(initialCursor);
  }

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !cursor) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || pending) return;
        startTransition(async () => {
          const next = await loadMorePosts(cursor);
          setPosts((p) => [...p, ...next.posts]);
          setCursor(next.nextCursor);
        });
      },
      { rootMargin: '400px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [cursor, pending]);

  if (posts.length === 0 && !optimistic?.pending.length) {
    return (
      <div className="w-full self-center">
        <div className="flex items-center justify-center">
          <p className="text-base sm:text-lg">So empty! Add a post to start a conversation.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full self-start">
      <ul className="mt-2 space-y-2 lg:mt-4 lg:space-y-4">
        {optimistic?.pending.map((p) => (
          <li key={p.id}>
            <PendingPostcard author={optimistic.author} content={p.content} />
          </li>
        ))}
        {posts.map((p) => (
          <li key={p.id}>
            <Postcard post={p} />
          </li>
        ))}
      </ul>
      {cursor && <div ref={sentinel} aria-hidden="true" />}
      {pending && <p>Loading…</p>}
    </div>
  );
}
