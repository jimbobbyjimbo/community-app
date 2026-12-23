import { and, eq, inArray, isNull, lt, sql } from 'drizzle-orm';
import 'server-only';

import { db } from '@/db/drizzle';
import { media, post } from '@/db/schema';

import { deletePending } from './media';
import { promotePostMedia } from './promote';

const ORPHAN_AGE = sql`now() - interval '24 hours'`;
const RETRY_POSTS = 20; // small batches keep each run well inside the time limits
const ORPHAN_BATCH = 100;

export async function cleanUpMedia() {
  // 1. Published posts whose files never reached the public bucket
  const stuck = await db
    .selectDistinct({ postId: media.postId })
    .from(media)
    .innerJoin(post, eq(post.id, media.postId))
    .where(and(eq(media.status, 'done'), eq(post.status, 'published')))
    .limit(RETRY_POSTS);

  for (const { postId } of stuck) {
    if (postId) await promotePostMedia(postId); // never throws, logs its own failures
  }

  // 2. Uploads never attached to anything
  const candidates = await db
    .select({ id: media.id })
    .from(media)
    .where(and(isNull(media.postId), isNull(media.commentId), lt(media.createdAt, ORPHAN_AGE)))
    .limit(ORPHAN_BATCH);

  let removed = 0;
  if (candidates.length) {
    // Check the conditions again while deleting, in case one was attached in the meantime
    const rows = await db
      .delete(media)
      .where(
        and(
          inArray(
            media.id,
            candidates.map((c) => c.id),
          ),
          isNull(media.postId),
          isNull(media.commentId),
        ),
      )
      .returning({ s3Key: media.s3Key, thumbKey: media.thumbKey });

    await deletePending(rows.flatMap((r) => [r.s3Key, r.thumbKey])); // orphans are always private
    removed = rows.length;
  }

  return { retriedPosts: stuck.length, removedUploads: removed };
}
