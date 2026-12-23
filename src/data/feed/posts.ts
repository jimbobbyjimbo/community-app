import { sql } from 'drizzle-orm';
import 'server-only';

import { authorColumns, avatar } from '@/data/storage/avatar';
import { signedPendingUrl } from '@/data/storage/media';
import { dbr } from '@/db/drizzle';

import { getReactionSummary } from './reactions';

const PAGE_SIZE = 20;

const encode = (ts: string, id: string) => Buffer.from(`${ts}|${id}`).toString('base64url');
function decode(cursor: string) {
  const [ts, id] = Buffer.from(cursor, 'base64url').toString().split('|');
  if (!ts || !id) throw new Error('Bad cursor');
  return { ts, id };
}

export async function getFeedPage(userId: string, cursor?: string | null) {
  const c = cursor ? decode(cursor) : null;

  const rows = await dbr.query.post.findMany({
    where: {
      status: 'published',
      ...(c && {
        RAW: (t) => sql`(${t.createdAt}, ${t.id}) < (${c.ts}::timestamptz, ${c.id}::uuid)`,
      }),
    },
    orderBy: { createdAt: 'desc', id: 'desc' },
    limit: PAGE_SIZE + 1, // one extra row tells us whether there's another page
    columns: {
      id: true,
      content: true,
      linkPreview: true,
      createdAt: true,
      commentCount: true,
      isPinned: true,
    },
    extras: {
      cursorTs: (t) => sql<string>`${t.createdAt}::text`, // full microsecond precision
    },
    with: {
      author: {
        columns: authorColumns,
      },
      hashtags: { columns: { label: true } },
      media: {
        where: { status: 'public' },
        orderBy: { sortOrder: 'asc' },
        columns: {
          id: true,
          kind: true,
          filename: true,
          s3Key: true,
          thumbKey: true,
          mimeType: true,
          sizeBytes: true,
          width: true,
          height: true,
          durationSec: true,
          altText: true,
        },
      },
      topLevelComments: {
        where: { status: 'published' },
        orderBy: { createdAt: 'desc' },
        limit: 2,
        columns: { id: true, content: true, createdAt: true },
        with: {
          author: {
            columns: authorColumns,
          },
        },
      },
    },
  });

  const hasMore = rows.length > PAGE_SIZE;
  const posts = hasMore ? rows.slice(0, PAGE_SIZE) : rows;
  const last = posts.at(-1);

  const ids = posts.map((p) => p.id);

  const reactionsByPost = await getReactionSummary(ids, userId);

  return {
    posts: posts.map(({ topLevelComments, ...p }) => ({
      ...p,
      author: p.author && { ...p.author, avatarSrc: avatar(p.author) },
      reactions: reactionsByPost.get(p.id) ?? [],
      comments: topLevelComments
        .map((c) => ({
          ...c,
          author: c.author && { ...c.author, avatarSrc: avatar(c.author) },
          mine: c.author?.userId === userId,
        }))
        .reverse(),
    })),
    nextCursor: hasMore && last ? encode(last.cursorTs, last.id) : null,
  };
}

export type FeedPost = Awaited<ReturnType<typeof getFeedPage>>['posts'][number];

export async function getDraftPage(userId: string) {
  const posts = await dbr.query.post.findMany({
    where: {
      status: 'draft',
      authorId: userId,
    },
    orderBy: { createdAt: 'desc', id: 'desc' },
    columns: {
      id: true,
      content: true,
      linkPreview: true,
      createdAt: true,
      updatedAt: true,
    },
    with: {
      hashtags: { columns: { label: true } },
      media: {
        where: { status: 'done' },
        orderBy: { sortOrder: 'asc' },
        columns: {
          id: true,
          kind: true,
          filename: true,
          s3Key: true,
          thumbKey: true,
          altText: true,
        },
      },
    },
  });
  return Promise.all(
    posts.map(async (p) => ({
      ...p,
      media: await Promise.all(
        p.media.map(async ({ s3Key, thumbKey, ...m }) => ({
          ...m,
          previewUrl:
            m.kind === 'document'
              ? null
              : await signedPendingUrl(m.kind === 'video' ? thumbKey : s3Key),
        })),
      ),
    })),
  );
}

export type DraftPost = Awaited<ReturnType<typeof getDraftPage>>[number];
