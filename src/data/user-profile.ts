import { cookies } from 'next/headers';
import { cache } from 'react';
import 'server-only';

import { avatarUrl } from '@/data/storage/avatar';
import { dbr } from '@/db/drizzle';
import { userProfile } from '@/db/schema';
import { requireUserId } from '@/lib/auth/guards';
import { cookieName, type UserPrefs } from '@/utils/prefs';

type UserProfile = typeof userProfile.$inferInsert;
export interface ExtUserProfile extends UserProfile {
  avatarSrc: string | null;
}

export const DEFAULT_WO_SIDEBAR: Omit<UserPrefs, 'sidebar'> = {
  colourScheme: 'slate',
  themeMode: 'system',
  motionPref: 'system',
  fontSize: 'regular',
  muted: false,
  mutedUntil: null,
};

export const getUserProfile = cache(async (): Promise<ExtUserProfile> => {
  const userId = await requireUserId();

  const profile = await dbr.query.userProfile.findFirst({
    where: { userId },
  });

  if (!profile)
    return {
      userId,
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
});

export const getUserPrefs = cache(async (): Promise<UserPrefs> => {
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
});
