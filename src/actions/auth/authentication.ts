'use server';

import { redirect } from 'next/navigation';

import { auth } from '@/lib/auth/server';
import { destroySession } from '@/lib/auth/session';

export async function signout() {
  await destroySession();
  await auth.signOut();
  redirect('/auth/sign-in');
}
