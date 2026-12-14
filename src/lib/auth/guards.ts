'use server';

import { auth } from '@/lib/auth/server';

export async function requireUserId() {
  const { data: session } = await auth.getSession();
  const id = session?.user?.id;
  if (!id) throw new Error('No authenticated user found.');
  return id;
}
