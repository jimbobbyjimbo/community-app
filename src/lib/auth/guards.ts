'use server';

import { is } from 'valibot';

import { UuidSchema } from '../definitions/editor';

export async function requirePostId(postId: string) {
  // stays sync
  if (!is(UuidSchema, postId)) throw new Error('Not a valid Post ID');
}
