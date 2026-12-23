'use server';

import { and, eq, gt, isNull, sql } from 'drizzle-orm';
import * as v from 'valibot';

import {
  deletePending,
  headPending,
  inspectImage,
  inspectPoster,
  pendingKey,
  presignUpload,
  sniffFile,
} from '@/data/storage/media';
import { db } from '@/db/drizzle';
import { media } from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { UuidSchema } from '@/lib/definitions/editor';
import {
  ConfirmUploadSchema,
  MAX_BYTES,
  POSTER_MAX_BYTES,
  UploadRequestSchema,
} from '@/lib/definitions/media';
import { documentFormatError, imageFormatError, videoFormatError } from '@/utils/files';

type Fail = { ok: false; error: string };
const fail = (error: string): Fail => ({ ok: false, error });
const UPLOADS_PER_HOUR = 30;

export async function requestUpload(input: unknown) {
  const { userId } = await verifySession();
  const parsed = v.safeParse(UploadRequestSchema, input);
  if (!parsed.success) return fail(parsed.issues[0].message);
  const req = parsed.output;

  // Stops one account filling the bucket
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(media)
    .where(and(eq(media.uploaderId, userId), gt(media.createdAt, sql`now() - interval '1 hour'`)));
  if (count >= UPLOADS_PER_HOUR) return fail('Too many uploads. Please try again later.');

  const id = crypto.randomUUID();
  const key = pendingKey(userId, id);
  const posterType = req.kind === 'video' ? req.posterType : undefined;
  const posterKey = posterType
    ? pendingKey(userId, id, posterType === 'image/webp' ? '-poster.webp' : '-poster.jpg')
    : null;

  await db.insert(media).values({
    id,
    uploaderId: userId,
    kind: req.kind,
    filename: req.filename,
    s3Key: key,
    thumbKey: posterKey,
    mimeType: req.mimeType,
    sizeBytes: req.sizeBytes,
  });

  const [upload, poster] = await Promise.all([
    presignUpload(key, req.mimeType, MAX_BYTES[req.kind]),
    posterKey && posterType ? presignUpload(posterKey, posterType, POSTER_MAX_BYTES) : null,
  ]);
  return { ok: true as const, id, upload, poster };
}

export async function confirmUpload(input: unknown) {
  const { userId } = await verifySession();
  const parsed = v.safeParse(ConfirmUploadSchema, input);
  if (!parsed.success) return fail('Invalid request');
  const { id, video } = parsed.output;

  const mine = and(eq(media.id, id), eq(media.uploaderId, userId), eq(media.status, 'pending'));
  const [row] = await db.select().from(media).where(mine);
  if (!row) return fail('Upload not found');

  const reject = async (error: string) => {
    console.warn('[upload] rejected', {
      id,
      userId,
      kind: row.kind,
      mimeType: row.mimeType,
      error,
    });
    await deletePending([row.s3Key, row.thumbKey]);
    await db.delete(media).where(mine);
    return fail(error);
  };

  const head = await headPending(row.s3Key);
  if (!head) return reject("The upload didn't finish. Please try again.");
  if (head.size > MAX_BYTES[row.kind] || head.contentType !== row.mimeType)
    return reject("That file isn't allowed.");

  const details: Partial<typeof media.$inferInsert> = { sizeBytes: head.size }; // the real size, not the claimed one
  try {
    if (row.kind === 'image') {
      const img = await inspectImage(row.s3Key);
      if (!img) return reject(imageFormatError);
      Object.assign(details, img);
    } else if (!(await sniffFile(row.s3Key, row.mimeType))) {
      return reject(row.kind === 'video' ? videoFormatError : documentFormatError);
    }

    if (row.kind === 'video') {
      if (video) Object.assign(details, video);
      // The poster is optional: drop a missing or bad one, keep the video
      if (row.thumbKey && !(await inspectPoster(row.thumbKey))) {
        await deletePending([row.thumbKey]);
        details.thumbKey = null;
      }
    }
  } catch {
    return reject("That file couldn't be read.");
  }

  const [done] = await db
    .update(media)
    .set({ ...details, status: 'done' })
    .where(mine)
    .returning({ id: media.id });
  return done ? { ok: true as const, id } : fail('Upload not found');
}

/** Only for uploads not yet linked to a post. Saving a draft handles linked ones (chunk 4). */
export async function removeUpload(id: string) {
  const { userId } = await verifySession();
  if (!v.is(UuidSchema, id)) return fail('Invalid request');

  const [row] = await db
    .delete(media)
    .where(
      and(
        eq(media.id, id),
        eq(media.uploaderId, userId),
        isNull(media.postId),
        isNull(media.commentId),
      ),
    )
    .returning({ s3Key: media.s3Key, thumbKey: media.thumbKey });
  if (row) await deletePending([row.s3Key, row.thumbKey]);
  return { ok: true as const };
}
