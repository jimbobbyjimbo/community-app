'use server';

import { io } from 'next/cache';
import { is } from 'valibot';

import { auth } from '@/lib/auth/server';

import { UuidSchema } from '../definitions/editor';

export async function requireUserId() {
  await io();
  const { data: session } = await auth.getSession();
  const id = session?.user?.id;
  if (!id) throw new Error('No authenticated user found.');
  return id;
}

export async function requirePostId(postId: string) {
  // stays sync
  if (!is(UuidSchema, postId)) throw new Error('Not a valid Post ID');
}
