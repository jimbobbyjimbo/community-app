import cx from 'classix';
import { notFound } from 'next/navigation';

import { newProfile, updateProfile } from '@/actions/auth/user-profile';
import { AccountToggle, Preferences, ProfileForm, Security } from '@/components/feed/account';
import { getUserPrefs } from '@/data/user-prefs';
import { getUserProfile } from '@/data/user-profile';
import { getColour } from '@/utils/colours';

export async function ProfileFrame({ option }: { option: string }) {
  const user = await getUserProfile();

  if (!user) return notFound();

  const prefs = await getUserPrefs();

  const { text, tab } = getColour(prefs.colourScheme);

  const handleSubmitProfile = user.username ? updateProfile : newProfile;

  return (
    <div className="mx-auto w-full max-w-3xl p-2 md:p-4 lg:p-8">
      <div className="space-y-4 lg:space-y-6">
        <h1 className={cx('font-headline text-4xl font-black lg:text-5xl', text)}>Your Account</h1>
        <AccountToggle />
        {option === 'profile' && (
          <ProfileForm submitAction={handleSubmitProfile} user={user} tab={tab} />
        )}
        {option === 'preferences' && <Preferences />}
        {option === 'security' && <Security />}
      </div>
    </div>
  );
}
