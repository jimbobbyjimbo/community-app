import { cacheTag } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import 'server-only';

import { dbr } from '@/db/drizzle';
import { getSession } from '@/lib/auth/session';
import { DEFAULT_PREFS, parsePrefs, PREFS_COOKIE, type DisplayPrefs } from '@/utils/prefs';

export async function prefsFromDb(userId: string): Promise<DisplayPrefs> {
  const row = await dbr.query.userPreferences.findFirst({
    where: { userId },
    columns: { colourScheme: true, themeMode: true, motionPref: true, fontSize: true },
  });
  return { ...DEFAULT_PREFS, ...row };
}

export async function readPrefs(userId: string): Promise<DisplayPrefs> {
  const jar = await cookies();
  return parsePrefs(jar.get(PREFS_COOKIE)?.value) ?? prefsFromDb(userId);
}

export async function getUserPrefs(): Promise<DisplayPrefs> {
  'use cache: private';
  cacheTag('user_prefs');

  const { userId } = await getSession();

  if (!userId) {
    redirect('/auth/sign-in');
  }
  try {
    return await readPrefs(userId);
  } catch (err) {
    console.error('getUserPrefs failed:', err);
    return DEFAULT_PREFS;
  }
}
