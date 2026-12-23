import 'server-only';
import { is } from 'valibot';

import { UuidSchema } from '@/lib/definitions/editor';

export function requirePostId(postId: string) {
  if (!is(UuidSchema, postId)) throw new Error('Not a valid Post ID');
}
