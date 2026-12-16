'use server';

import { and, eq, inArray } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { getOpenGraph } from '@/actions/auth/feed';
import { storeLinkImage } from '@/data/storage/image';
import { db, dbp } from '@/db/drizzle';
import {
  comment,
  commentHashtag,
  commentMentions,
  hashtag,
  post,
  postHashtag,
  postMentions,
  userProfile,
} from '@/db/schema';
import { requirePostId, requireUserId } from '@/lib/auth/guards';
import { publicFiles } from '@/lib/clients/media';
import { parseEditorState } from '@/lib/definitions/editor';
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

async function parseContent(serialized: string) {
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

async function upsertHashtags(tx: Tx, tags: string[]) {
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

async function syncPostLinks(tx: Tx, postId: string, tags: string[], mentionIds: string[]) {
  await tx.delete(postHashtag).where(eq(postHashtag.postId, postId));
  await tx.delete(postMentions).where(eq(postMentions.postId, postId));
  const tagIds = await upsertHashtags(tx, tags);
  if (tagIds.length)
    await tx.insert(postHashtag).values(tagIds.map((hashtagId) => ({ hashtagId, postId })));
  if (mentionIds.length)
    await tx.insert(postMentions).values(mentionIds.map((userId) => ({ userId, postId })));
}

export async function createPost(serialized: string, withLinkCard: boolean, status: StatusType) {
  if (status !== 'draft' && status !== 'published') throw new Error('Invalid status'); // #1
  const authorId = await requireUserId();
  const { content, tags, firstUrl, mentionIds } = await parseContent(serialized);
  const { linkPreview, image } = await buildLinkPreview(firstUrl, withLinkCard);

  await withImageCleanup(image, () =>
    dbp.transaction(async (tx) => {
      const [created] = await tx
        .insert(post)
        .values({ authorId, content, status, linkPreview })
        .returning({ id: post.id });
      await syncPostLinks(tx, created.id, tags, mentionIds);
    }),
  );

  revalidatePath(status === 'draft' ? '/drafts' : '/feed');
}

async function saveDraft(
  postId: string,
  serialized: string,
  withLinkCard: boolean,
  publish: boolean,
) {
  await requirePostId(postId); // #2
  const authorId = await requireUserId();
  const { content, tags, firstUrl, mentionIds } = await parseContent(serialized);

  const ownDraft = and(eq(post.id, postId), eq(post.authorId, authorId), eq(post.status, 'draft'));
  const [existing] = await db.select({ linkPreview: post.linkPreview }).from(post).where(ownDraft);
  if (!existing) throw new Error('Draft not found.');

  // After the ownership check, so a bad request can't trigger fetches or uploads
  const { linkPreview, image } = await buildLinkPreview(firstUrl, withLinkCard);

  await withImageCleanup(image, () =>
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
    }),
  );

  const oldKey = existing.linkPreview?.imageKey;
  if (oldKey && oldKey !== image?.key) await publicFiles.delete(oldKey).catch(() => {});

  return { authorId, mentionIds };
}

export async function publishPost(postId: string, serialized: string, withLinkCard: boolean) {
  const { authorId, mentionIds } = await saveDraft(postId, serialized, withLinkCard, true);
  // Later: notify mentionIds.filter((id) => id !== authorId)
  revalidatePath('/drafts');
  revalidatePath('/feed'); // #3
}

export async function updatePost(postId: string, serialized: string, withLinkCard: boolean) {
  await saveDraft(postId, serialized, withLinkCard, false);
  revalidatePath('/drafts');
}

export async function createComment(postId: string, serialized: string) {
  await requirePostId(postId);
  const authorId = await requireUserId();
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
      .values({ postId, authorId, content })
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
