import cx from 'classix';
import { cacheTag } from 'next/cache';
import { notFound } from 'next/navigation';

import { newProfile, updateProfile } from '@/actions/auth/user-profile';
import { AccountToggle, Preferences, ProfileForm, Security } from '@/components/feed/account';
import { getUserPrefs, getUserProfile, type ExtUserProfile } from '@/data/user-profile';
import { getColour } from '@/utils/colours';
import type { UserPrefs } from '@/utils/prefs';

async function getProfile(user: ExtUserProfile) {
  'use cache';
  cacheTag('user_profile');
  return user;
}

async function getColourScheme(prefs: UserPrefs) {
  'use cache';
  cacheTag('user_prefs');
  return prefs.colourScheme;
}

export async function ProfileFrame({ option }: { option: string }) {
  const user = await getUserProfile();

  if (!user) return notFound();

  const userData = await getProfile(user);

  const prefs = await getUserPrefs();
  const colourScheme = await getColourScheme(prefs);

  const { text, tab } = getColour(colourScheme);

  const handleSubmitProfile = userData.userId ? updateProfile : newProfile;

  return (
    <div className="mx-auto w-full max-w-3xl p-2 md:p-4 lg:p-8">
      <div className="space-y-4 lg:space-y-6">
        <h1 className={cx('font-headline text-4xl font-black lg:text-5xl', text)}>Your Account</h1>
        <AccountToggle />
        {option === 'profile' && (
          <ProfileForm submitAction={handleSubmitProfile} user={userData} tab={tab} />
        )}
        {option === 'preferences' && <Preferences />}
        {option === 'security' && <Security />}
      </div>
    </div>
  );
}
