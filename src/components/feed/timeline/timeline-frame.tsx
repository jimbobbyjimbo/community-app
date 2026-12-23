import { redirect } from 'next/navigation';

import { loadInitialPosts } from '@/actions/auth/feed';
import { MainPost } from '@/components/feed/main/main-post';
import { getUserPrefs } from '@/data/user-prefs';
import { getUserProfile } from '@/data/user-profile';

import { UploadTest } from '../test/upload-test';
import { OptimisticPostsProvider } from './optimistic-posts';
import { Timeline } from './timeline';

export default async function TimelineFrame() {
  const [user, { posts, nextCursor }, { colourScheme }] = await Promise.all([
    getUserProfile(),
    loadInitialPosts(),
    getUserPrefs(),
  ]);
  if (!user) return redirect('/auth/sign-in');
  if (!user.username) redirect('/feed/create-profile');

  return (
    <OptimisticPostsProvider author={{ username: user.username, avatarSrc: user.avatarSrc }}>
      <MainPost colour={colourScheme}>
        <UploadTest />
        <Timeline initialPosts={posts} initialCursor={nextCursor} />
      </MainPost>
    </OptimisticPostsProvider>
  );
}
