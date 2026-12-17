import { authorColumns, avatar } from '@/data/storage/avatar';
import { dbr } from '@/db/drizzle';
import 'server-only';

const MAX_COMMENTS = 200; // a guard rail, not pagination

export async function getPostComments(postId: string, userId: string) {
  const rows = await dbr.query.comment.findMany({
    where: { postId, parentId: { isNull: true }, status: 'published' },
    orderBy: { createdAt: 'asc' },
    limit: MAX_COMMENTS,
    columns: { id: true, content: true, createdAt: true },
    with: { author: { columns: authorColumns } },
  });
  return rows.map((c) => ({
    ...c,
    author: c.author && { ...c.author, avatarSrc: avatar(c.author) },
    mine: c.author?.userId === userId,
  }));
}

export type PostComment = Awaited<ReturnType<typeof getPostComments>>[number];
