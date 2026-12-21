'use server';

import { cacheTag } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { avatarUrl } from '@/data/storage/avatar';
import { dbr } from '@/db/drizzle';
import { userProfile } from '@/db/schema';
import { getSession } from '@/lib/auth/session';
import { cookieName, DEFAULT_WO_SIDEBAR, type UserPrefs } from '@/utils/prefs';

type UserProfile = typeof userProfile.$inferInsert;
export interface ExtUserProfile extends UserProfile {
  avatarSrc: string | null;
  emailVerified: boolean;
}

export async function getUserProfile(): Promise<ExtUserProfile> {
  'use cache: private';
  cacheTag('user_profile');

  const { userId, verifiedEmail } = await getSession();

  if (!userId) {
    redirect('/auth/sign-in');
  }

  const profile = await dbr.query.userProfile.findFirst({
    where: { userId },
  });

  if (!profile)
    return {
      userId,
      role: 'member',
      username: '',
      bio: null,
      region: null,
      avatarKey: null,
      avatarSrc: null,
      emailVerified: verifiedEmail ? verifiedEmail : false,
    };

  return {
    userId: profile.userId,
    role: profile.role,
    username: profile.username,
    bio: profile.bio,
    region: profile.region,
    avatarKey: profile.avatarSmallKey,
    avatarSrc: avatarUrl(profile.avatarSmallKey),
    emailVerified: verifiedEmail ? verifiedEmail : false,
  };
}

export async function getUserPrefs(): Promise<UserPrefs> {
  'use cache: private';
  cacheTag('user_prefs');

  const { userId } = await getSession();

  if (!userId) {
    redirect('/auth/sign-in');
  }

  const prefs = await dbr.query.userPreferences.findFirst({
    where: { userId },
  });

  const jar = await cookies();
  const sidebar = jar.get(cookieName('sidebar'))?.value;

  if (!prefs)
    return {
      sidebar: sidebar === 'narrow' ? sidebar : 'wide',
      ...DEFAULT_WO_SIDEBAR,
    };

  return {
    sidebar: sidebar === 'narrow' ? sidebar : 'wide',
    ...prefs,
  };
}
