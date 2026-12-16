import 'server-only';
import { count, inArray, min, sql } from 'drizzle-orm';

import { dbr } from '@/db/drizzle';
import { reaction } from '@/db/schema';

export type ReactionSummary = { emoji: string; count: number; mine: boolean };

export async function getReactionSummary(postIds: string[], userId: string) {
  const summary = postIds.length
    ? await dbr
        .select({
          postId: reaction.postId,
          emoji: reaction.emoji,
          count: count(),
          mine: sql<boolean>`bool_or(${reaction.userId} = ${userId})`,
        })
        .from(reaction)
        .where(inArray(reaction.postId, postIds))
        .groupBy(reaction.postId, reaction.emoji)
        .orderBy(min(reaction.createdAt))
    : [];

  const reactionsByPost = new Map<string, ReactionSummary[]>();

  for (const { postId, ...r } of summary) {
    if (!postId) continue;
    const list = reactionsByPost.get(postId);
    if (list) list.push(r);
    else reactionsByPost.set(postId, [r]);
  }

  return reactionsByPost;
}
