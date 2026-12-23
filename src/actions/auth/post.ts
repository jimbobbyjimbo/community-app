'use server';

import { and, eq, inArray, isNull, notInArray, or } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import * as v from 'valibot';

import { getOpenGraph } from '@/actions/auth/feed';
import { storeLinkImage } from '@/data/storage/image';
import { deletePending } from '@/data/storage/media';
import { promotePostMedia } from '@/data/storage/promote';
import { db, dbp } from '@/db/drizzle';
import {
  hashtag,
  media,
  notifications,
  post,
  postHashtag,
  postMentions,
  userProfile,
} from '@/db/schema';
import { verifySession } from '@/lib/auth/dal';
import { requirePostId } from '@/lib/auth/guards';
import { publicFiles } from '@/lib/clients/media';
import { parseEditorState } from '@/lib/definitions/editor';
import { AttachmentsSchema, type AttachmentInput } from '@/lib/definitions/media';
import type { LexicalJSON, StatusType, Tx } from '@/lib/types';

function extractEntities(state: LexicalJSON) {
  const userIds = new Set<string>();
  const tags = new Set<string>();
  let firstUrl: string | null = null;

  const walk = (node?: LexicalJSON) => {
    if (!node) return;
    if (node.type === 'mention' && node.userId) userIds.add(node.userId);
    if (node.type === 'hashtag' && node.text) {
      const tag = node.text.replace(/^#/, '').toLowerCase().slice(0, 50);
      if (tag) tags.add(tag);
    }
    if (!firstUrl && (node.type === 'autolink' || node.type === 'link') && node.url) {
      firstUrl = node.url;
    }
    node.children?.forEach(walk);
  };
  walk(state.root);

  return { userIds: [...userIds], tags: [...tags], firstUrl };
}

export async function parseContent(serialized: string) {
  const content = parseEditorState(serialized);
  const { userIds, tags, firstUrl } = extractEntities(content);
  // Never trust client-supplied IDs: keep only mentions of real profiles.
  const mentionIds = userIds.length
    ? (
        await db
          .select({ id: userProfile.userId })
          .from(userProfile)
          .where(inArray(userProfile.userId, userIds))
      ).map((u) => u.id)
    : [];
  return { content, tags, firstUrl, mentionIds };
}

async function buildLinkPreview(firstUrl: string | null, withLinkCard: boolean) {
  const og = withLinkCard && firstUrl ? await getOpenGraph(firstUrl) : null;
  const image = og?.image ? await storeLinkImage(og.image) : null;
  const linkPreview = og && {
    url: og.url,
    title: og.title,
    description: og.description,
    siteName: og.siteName,
    imageKey: image?.key ?? null,
    layout: image?.layout ?? 'compact',
  };
  return { linkPreview, image };
}

async function withImageCleanup<T>(image: { key: string } | null, write: () => Promise<T>) {
  try {
    return await write();
  } catch (err) {
    if (image) await publicFiles.delete(image.key).catch(() => {});
    throw err;
  }
}

export async function upsertHashtags(tx: Tx, tags: string[]) {
  if (!tags.length) return [];
  await tx
    .insert(hashtag)
    .values(tags.map((label) => ({ label })))
    .onConflictDoNothing();
  const rows = await tx
    .select({ id: hashtag.id })
    .from(hashtag)
    .where(inArray(hashtag.label, tags));
  return rows.map((r) => r.id);
}

async function notifyMentions(tx: Tx, authorId: string, postId: string, mentionIds: string[]) {
  const recipients = mentionIds.filter((id) => id !== authorId);
  if (!recipients.length) return;
  await tx
    .insert(notifications)
    .values(recipients.map((recipientId) => ({ userId: recipientId, actorId: authorId, postId })));
}

function parseAttachments(input: unknown) {
  const parsed = v.safeParse(AttachmentsSchema, input);
  if (!parsed.success) throw new Error(parsed.issues[0].message);
  return parsed.output;
}

async function syncAttachments(tx: Tx, postId: string, userId: string, list: AttachmentInput) {
  const ids = list.map((a) => a.id);

  const removed = await tx
    .delete(media)
    .where(and(eq(media.postId, postId), ids.length ? notInArray(media.id, ids) : undefined))
    .returning({ s3Key: media.s3Key, thumbKey: media.thumbKey });

  for (const [sortOrder, a] of list.entries()) {
    const [linked] = await tx
      .update(media)
      .set({ postId, sortOrder, altText: a.altText || null })
      .where(
        and(
          eq(media.id, a.id),
          eq(media.uploaderId, userId), // never trust client-supplied IDs
          eq(media.status, 'done'), // only checked uploads
          isNull(media.commentId),
          or(isNull(media.postId), eq(media.postId, postId)), // not someone else's post
        ),
      )
      .returning({ id: media.id });
    if (!linked) throw new Error('Attachment not found'); // rolls back the whole save
  }

  return removed.flatMap((r) => [r.s3Key, r.thumbKey]);
}

async function syncPostLinks(tx: Tx, postId: string, tags: string[], mentionIds: string[]) {
  await tx.delete(postHashtag).where(eq(postHashtag.postId, postId));
  await tx.delete(postMentions).where(eq(postMentions.postId, postId));
  const tagIds = await upsertHashtags(tx, tags);
  if (tagIds.length)
    await tx.insert(postHashtag).values(tagIds.map((hashtagId) => ({ hashtagId, postId })));
  if (mentionIds.length)
    await tx.insert(postMentions).values(mentionIds.map((userId) => ({ userId, postId })));
}

export async function createPost(
  serialized: string,
  withLinkCard: boolean,
  status: StatusType,
  attachments: unknown = [],
) {
  if (status !== 'draft' && status !== 'published') throw new Error('Invalid status');
  const { userId } = await verifySession();
  const list = parseAttachments(attachments);
  const { content, tags, firstUrl, mentionIds } = await parseContent(serialized);
  const { linkPreview, image } = await buildLinkPreview(firstUrl, withLinkCard);

  const postId = await withImageCleanup(image, () =>
    dbp.transaction(async (tx) => {
      const [created] = await tx
        .insert(post)
        .values({ authorId: userId, content, status, linkPreview })
        .returning({ id: post.id });
      await syncPostLinks(tx, created.id, tags, mentionIds);
      await syncAttachments(tx, created.id, userId, list); // nothing to remove on a new post
      if (status === 'published') await notifyMentions(tx, userId, created.id, mentionIds);
      return created.id;
    }),
  );

  if (status === 'published') await promotePostMedia(postId);
  revalidatePath(status === 'draft' ? '/feed/drafts' : '/feed');
}

async function saveDraft(
  postId: string,
  serialized: string,
  withLinkCard: boolean,
  publish: boolean,
  attachments: unknown,
) {
  requirePostId(postId);
  const { userId } = await verifySession();
  const list = parseAttachments(attachments);
  const { content, tags, firstUrl, mentionIds } = await parseContent(serialized);

  const ownDraft = and(eq(post.id, postId), eq(post.authorId, userId), eq(post.status, 'draft'));
  const [existing] = await db.select({ linkPreview: post.linkPreview }).from(post).where(ownDraft);
  if (!existing) throw new Error('Draft not found.');

  // After the ownership check, so a bad request can't trigger fetches or uploads
  const { linkPreview, image } = await buildLinkPreview(firstUrl, withLinkCard);

  const removedKeys = await withImageCleanup(image, () =>
    dbp.transaction(async (tx) => {
      const [updated] = await tx
        .update(post)
        .set({
          content,
          linkPreview,
          ...(publish ? { status: 'published' as const, createdAt: new Date() } : {}),
        })
        .where(ownDraft)
        .returning({ id: post.id });
      if (!updated) throw new Error('Draft not found.');
      await syncPostLinks(tx, postId, tags, mentionIds);
      const keys = await syncAttachments(tx, postId, userId, list);
      if (publish) await notifyMentions(tx, userId, postId, mentionIds);
      return keys;
    }),
  );

  await deletePending(removedKeys);

  const oldKey = existing.linkPreview?.imageKey;
  if (oldKey && oldKey !== image?.key) await publicFiles.delete(oldKey).catch(() => {});

  return { userId, mentionIds };
}

export async function publishPost(
  postId: string,
  serialized: string,
  withLinkCard: boolean,
  attachments: unknown,
) {
  await saveDraft(postId, serialized, withLinkCard, true, attachments);
  await promotePostMedia(postId);
  revalidatePath('/feed/drafts');
  revalidatePath('/feed'); // #3
}

export async function updatePost(
  postId: string,
  serialized: string,
  withLinkCard: boolean,
  attachments: unknown,
) {
  await saveDraft(postId, serialized, withLinkCard, false, attachments);
  revalidatePath('/feed/drafts');
}
