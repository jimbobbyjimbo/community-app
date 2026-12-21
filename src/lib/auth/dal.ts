import { cacheLife } from 'next/cache';
import { redirect } from 'next/navigation';
import 'server-only';

import { dbr } from '@/db/drizzle';

import { getSession } from './session';

export async function verifySession() {
  'use cache: private';
  cacheLife({ expire: 60 });
  const { userId, email } = await getSession();

  if (!userId) redirect('/auth/sign-in');

  return { isAuth: true, userId, email };
}

export async function verifyEmail() {
  'use cache: private';
  cacheLife({ stale: 60 });
  const { userId, email, verifiedEmail } = await getSession();

  if (!userId) {
    redirect('/auth/sign-in');
  }

  return { email, verifiedEmail };
}

export async function verifyAdmin() {
  'use cache: private';
  cacheLife({ stale: 60 });
  const { userId } = await getSession();

  if (!userId) {
    redirect('/feed');
  }

  const profile = await dbr.query.userProfile.findFirst({
    where: { userId },
    columns: { role: true },
  });

  if (profile?.role !== 'admin') {
    redirect('/auth/sign-in');
  }

  return { isAdmin: true, userId };
}
