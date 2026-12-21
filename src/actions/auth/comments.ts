'use server';

import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { getPostComments } from '@/data/feed/comments';
import { dbp } from '@/db/drizzle';
import { comment, commentHashtag, commentMentions, post } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { requirePostId } from '@/lib/auth/guards';

import { parseContent, upsertHashtags } from './post';

export async function loadAllComments(postId: string) {
  await requirePostId(postId);
  const { userId } = await verifySession();
  return getPostComments(postId, userId);
}

export async function createComment(postId: string, serialized: string) {
  await requirePostId(postId);
  const { userId } = await verifySession();
  const { content, tags, mentionIds } = await parseContent(serialized);

  // NB: interactive transactions need the WebSocket (neon-serverless) driver, not neon-http.
  await dbp.transaction(async (tx) => {
    const [target] = await tx
      .select({ id: post.id })
      .from(post)
      .where(and(eq(post.id, postId), eq(post.status, 'published')))
      .for('share');

    if (!target) throw new Error('Post does not exist');

    const [created] = await tx
      .insert(comment)
      .values({ postId, authorId: userId, content })
      .returning({ id: comment.id });
    const commentId = created.id;

    const tagIds = await upsertHashtags(tx, tags);
    if (tagIds.length)
      await tx.insert(commentHashtag).values(tagIds.map((hashtagId) => ({ hashtagId, commentId })));
    if (mentionIds.length)
      await tx.insert(commentMentions).values(mentionIds.map((userId) => ({ userId, commentId })));
  });

  // Later: notify mentionIds.filter((id) => id !== authorId), after the commit.
  revalidatePath('/feed');
}
