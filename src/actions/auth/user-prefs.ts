'use server';

import { cookies } from 'next/headers';

import { updateUserPrefs } from '@/data/revalidations';
import { readPrefs } from '@/data/user-prefs';
import { db } from '@/db/drizzle';
import { userPreferences } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { COOKIE_OPTS_YEAR } from '@/utils/cookies';
import {
  ALLOWED,
  DisplayPrefs,
  isAllowed,
  type PrefAction,
  PREFS_COOKIE,
  reducePrefs,
} from '@/utils/prefs';

type Result = { ok: true } | { ok: false; error: string };

export async function updatePrefs(action: PrefAction): Promise<Result> {
  const { userId } = await verifySession();

  let patch: Partial<typeof userPreferences.$inferInsert> | null = null; // for the database
  let next: DisplayPrefs | null = null; // for the cookie

  switch (action?.type) {
    case 'set': {
      if (!(action.key in ALLOWED) || !isAllowed(action.key, action.value)) {
        return { ok: false, error: 'Invalid preference' };
      }
      next = reducePrefs(await readPrefs(userId), action);
      // The sidebar is device-only, so it skips the database
      if (action.key !== 'sidebar') patch = { [action.key]: action.value };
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
  if (patch) {
    await db
      .insert(userPreferences)
      .values({ userId, ...patch })
      .onConflictDoUpdate({ target: userPreferences.userId, set: patch });
  }

  if (next) {
    (await cookies()).set(PREFS_COOKIE, JSON.stringify(next), COOKIE_OPTS_YEAR);
  }

  if (patch) await updateUserPrefs();

  return { ok: true };
}
