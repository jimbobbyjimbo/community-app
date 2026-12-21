'use server';

import { cookies } from 'next/headers';

import { updateUserPrefs } from '@/data/revalidations';
import { db } from '@/db/drizzle';
import { userPreferences } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { ALLOWED, cookieName, isAllowed, type PrefAction } from '@/utils/prefs';

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 60 * 60 * 24 * 365,
} as const;

type Result = { ok: true } | { ok: false; error: string };

export async function updatePrefs(action: PrefAction): Promise<Result> {
  const { userId } = await verifySession();

  let patch: Partial<typeof userPreferences.$inferInsert>;

  switch (action?.type) {
    case 'set': {
      if (!(action.key in ALLOWED) || !isAllowed(action.key, action.value)) {
        return { ok: false, error: 'Invalid preference' };
      }
      // Every settable pref gets a cookie for first paint
      (await cookies()).set(cookieName(action.key), action.value, COOKIE_OPTS);
      if (action.key === 'sidebar') return { ok: true }; // device-only, no DB
      patch = { [action.key]: action.value };
      break;
    }
    case 'mute': {
      const { until } = action;
      if (until !== null && (!(until instanceof Date) || until <= new Date())) {
        return { ok: false, error: 'Invalid mute time' };
      }
      patch = { muted: until === null, mutedUntil: until };
      break;
    }
    case 'unmute':
      patch = { muted: false, mutedUntil: null };
      break;
    default:
      return { ok: false, error: 'Unknown action' };
  }

  await db
    .insert(userPreferences)
    .values({ userId, ...patch })
    .onConflictDoUpdate({ target: userPreferences.userId, set: patch });

  updateUserPrefs().catch(console.error);

  return { ok: true };
}
