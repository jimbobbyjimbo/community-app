import { loadInitialPosts } from '@/actions/auth/feed';
import { MainPost } from '@/components/feed/main/main-post';
import { getUserPrefs } from '@/data/user-profile';

import { Timeline } from './timeline';

export default async function TimelineFrame() {
  const { posts, nextCursor } = await loadInitialPosts();
  const { colourScheme } = await getUserPrefs();

  return (
    <MainPost colour={colourScheme}>
      <Timeline initialPosts={posts} initialCursor={nextCursor} />
    </MainPost>
  );
}
