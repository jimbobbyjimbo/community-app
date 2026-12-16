import { loadInitialPosts } from '@/actions/auth/feed';
import { EditorCard } from '@/components/feed/text-editor/editor-card';

import { Timeline } from './timeline';

export default async function TimelineFrame() {
  const { posts, nextCursor } = await loadInitialPosts();

  return (
    <div className="mx-auto flex h-full w-full max-w-3xl">
      <Timeline initialPosts={posts} initialCursor={nextCursor} />
      <EditorCard />
    </div>
  );
}
