'use server';

import { and, eq } from 'drizzle-orm';

import { getReactionSummary } from '@/data/feed/reactions';
import { dbp } from '@/db/drizzle';
import { post, reaction } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { requirePostId } from '@/lib/auth/guards';

function isUnified(value: string): boolean {
  return value
    .split('-')
    .every((hex) => /^[\da-f]{1,6}$/i.test(hex) && parseInt(hex, 16) <= 0x10ffff);
}

export async function addPostReaction(postId: string, emoji: string) {
  await requirePostId(postId);
  const { userId } = await verifySession();
  if (!isUnified(emoji)) throw new Error('Not a unified emoji string.');

  await dbp.transaction(async (tx) => {
    const [target] = await tx
      .select({ id: post.id })
      .from(post)
      .where(and(eq(post.id, postId), eq(post.status, 'published')))
      .for('share');

    if (!target) throw new Error('Post does not exist');

    await tx
      .insert(reaction)
      .values({ userId, postId, commentId: null, emoji })
      .onConflictDoNothing();
  });

  return (await getReactionSummary([postId], userId)).get(postId) ?? [];
}
