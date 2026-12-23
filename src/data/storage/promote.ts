import { and, eq } from 'drizzle-orm';
import 'server-only';

import { processImageObject } from '@/data/storage/image';
import {
  attachmentDisposition,
  copyToPublic,
  deletePending,
  publishPoster,
} from '@/data/storage/media';
import { db } from '@/db/drizzle';
import { media } from '@/db/schema';
import { EXTENSIONS } from '@/utils/files';

type MediaRow = typeof media.$inferSelect;

async function promoteOne(row: MediaRow) {
  let update: Partial<typeof media.$inferInsert>;

  if (row.kind === 'image') {
    const res = await processImageObject(row.s3Key, row.id);
    if (!res.ok) throw new Error(res.error);
    update = { s3Key: res.key, thumbKey: res.small, width: res.width, height: res.height };
  } else {
    const ext = EXTENSIONS[row.mimeType];
    if (!ext) throw new Error(`No extension for ${row.mimeType}`);
    const folder = row.kind === 'video' ? 'videos' : 'documents';
    const key = `${folder}/${row.id}.${ext}`;

    await copyToPublic(
      row.s3Key,
      key,
      row.mimeType,
      row.kind === 'document' ? attachmentDisposition(row.filename) : undefined,
    );
    // A broken poster shouldn't stop the video
    const thumbKey =
      row.kind === 'video' && row.thumbKey
        ? await publishPoster(row.thumbKey, row.id).catch(() => null)
        : null;
    update = { s3Key: key, thumbKey };
  }

  const [moved] = await db
    .update(media)
    .set({ ...update, status: 'public' })
    .where(and(eq(media.id, row.id), eq(media.status, 'done'))) // only once, even if two runs overlap
    .returning({ id: media.id });

  if (moved) await deletePending([row.s3Key, row.thumbKey]); // after the row points at the public copy
}

/** Never throws: a failed file stays 'done' (hidden from the feed) and the clean-up job retries it. */
export async function promotePostMedia(postId: string) {
  const rows = await db
    .select()
    .from(media)
    .where(and(eq(media.postId, postId), eq(media.status, 'done')));

  const started = Date.now();
  const results = await Promise.allSettled(rows.map(promoteOne));
  results.forEach((r, i) => {
    if (r.status === 'rejected') console.error('[media] promote failed', rows[i].id, r.reason);
  });
  if (rows.length)
    console.info(`[media] promoted ${rows.length} file(s) in ${Date.now() - started}ms`);
}
