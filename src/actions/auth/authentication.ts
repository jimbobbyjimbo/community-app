'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { auth } from '@/lib/auth/server';
import { destroySession } from '@/lib/auth/session';
import { PREFS_COOKIE } from '@/utils/prefs';

export async function signout() {
  const jar = await cookies();

  await destroySession();
  await auth.signOut();
  jar.delete(PREFS_COOKIE);
  redirect('/auth/sign-in');
}
