import cx from 'classix';
import { notFound, redirect } from 'next/navigation';

import { newProfile } from '@/actions/auth/user-profile';
import { ProfileForm } from '@/components/feed/account';
import { getUserPrefs } from '@/data/user-prefs';
import { getUserProfile } from '@/data/user-profile';
import { getColour } from '@/utils/colours';

export async function CreateProfileFrame() {
  const user = await getUserProfile();

  if (!user) return notFound();

  if (user.username) redirect('/feed');

  const prefs = await getUserPrefs();
  const { text, tab } = getColour(prefs.colourScheme);

  return (
    <div className="mx-auto w-full max-w-3xl p-2 md:p-4 lg:p-8">
      <div className="space-y-4 lg:space-y-6">
        <h1 className={cx('font-headline text-4xl font-black lg:text-5xl', text)}>
          Create Your Account
        </h1>
        <ProfileForm submitAction={newProfile} user={user} tab={tab} />
      </div>
    </div>
  );
}
