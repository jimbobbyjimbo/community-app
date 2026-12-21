import { redirect } from 'next/navigation';

import { loadInitialPosts } from '@/actions/auth/feed';
import { MainPost } from '@/components/feed/main/main-post';
import { getUserPrefs, getUserProfile } from '@/data/user-profile';

import { Timeline } from './timeline';

export default async function TimelineFrame() {
  const user = await getUserProfile();
  if (!user) return redirect('/auth/sign-in');

  if (!user.username) redirect('/feed/create-profile');

  const { posts, nextCursor } = await loadInitialPosts();
  const { colourScheme } = await getUserPrefs();

  return (
    <MainPost colour={colourScheme}>
      <Timeline initialPosts={posts} initialCursor={nextCursor} />
    </MainPost>
  );
}
