import { loadInitialPosts } from '@/actions/auth/feed';
import { EditorCard } from '@/components/feed/text-editor/editor-card';
import { getUserPrefs } from '@/data/user-profile';

import { Timeline } from './timeline';

export default async function TimelineFrame() {
  const { posts, nextCursor } = await loadInitialPosts();
  const { colourScheme } = await getUserPrefs();

  return (
    <div className="mx-auto flex h-full w-full flex-col overflow-x-clip lg:max-w-3xl">
      <div className="flex h-full">
        <Timeline initialPosts={posts} initialCursor={nextCursor} />
      </div>
      <div className="sticky bottom-2 block lg:bottom-4">
        <EditorCard colour={colourScheme} />
      </div>
    </div>
  );
}
