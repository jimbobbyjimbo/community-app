import { cacheLife } from 'next/cache';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import 'server-only';

import { dbr } from '@/db/drizzle';

import { getSession } from './session';

export const verifySession = cache(async () => {
  'use cache: private';
  cacheLife({ expire: 60 });
  const { userId } = await getSession();

  if (!userId) redirect('/auth/sign-in');

  return { isAuth: true, userId };
});

export const verifyEmail = cache(async () => {
  'use cache: private';
  cacheLife({ stale: 60 });
  const { userId, email, verifiedEmail } = await getSession();

  if (!userId) {
    redirect('/auth/sign-in');
  }

  return { email, verifiedEmail };
});

export async function verifyAdmin(): Promise<boolean> {
  'use cache: private';
  cacheLife({ stale: 60 });
  const { userId } = await getSession();

  if (!userId) {
    redirect('/auth/sign-in');
  }

  const profile = await dbr.query.userProfile.findFirst({
    where: { userId },
    columns: { role: true },
  });

  return profile?.role === 'admin';
}
