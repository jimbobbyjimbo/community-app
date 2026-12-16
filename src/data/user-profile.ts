'use server';

import { cookies } from 'next/headers';

import { avatarUrl } from '@/data/storage/avatar';
import { dbr } from '@/db/drizzle';
import { userProfile } from '@/db/schema';
import { requireUserId } from '@/lib/auth/guards';
import { cookieName, DEFAULT_WO_SIDEBAR, type UserPrefs } from '@/utils/prefs';

type UserProfile = typeof userProfile.$inferInsert;
export interface ExtUserProfile extends UserProfile {
  avatarSrc: string | null;
}

export async function getUserProfile(): Promise<ExtUserProfile> {
  const id = await requireUserId();

  const profile = await dbr.query.userProfile.findFirst({
    where: { userId: id },
  });

  if (!profile)
    return {
      userId: id,
      username: '',
      bio: null,
      region: null,
      avatarKey: null,
      avatarSrc: null,
    };

  return {
    userId: profile.userId,
    username: profile.username,
    bio: profile.bio,
    region: profile.region,
    avatarKey: profile.avatarKey,
    avatarSrc: avatarUrl(profile.avatarKey),
  };
}

export async function getUserPrefs(): Promise<UserPrefs> {
  const userId = await requireUserId();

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
