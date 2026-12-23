import cx from 'classix';
import { redirect } from 'next/navigation';

import { loadDraftPosts } from '@/actions/auth/feed';
import { getUserPrefs } from '@/data/user-prefs';
import { getUserProfile } from '@/data/user-profile';
import { getColour } from '@/utils/colours';

import { DraftCard } from './draft-card';

export default async function DraftsFrame() {
  const user = await getUserProfile();
  if (!user) return redirect('/auth/sign-in');
  const drafts = await loadDraftPosts();

  const prefs = await getUserPrefs();
  const { text } = getColour(prefs.colourScheme);

  return (
    <div className="mx-auto w-full max-w-3xl p-2 md:p-4 lg:p-8">
      <div className="space-y-4 lg:space-y-6">
        <h1 className={cx('font-headline text-4xl font-black lg:text-5xl', text)}>Drafts</h1>
        <ul className="space-y-2 lg:space-y-4">
          {drafts.map((draft) => (
            <li key={draft.id}>
              <DraftCard post={draft} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
