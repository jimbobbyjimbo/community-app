import { asc, ilike, sql } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';

import { db } from '@/db/drizzle';
import { hashtag, userProfile } from '@/db/schema';
import { auth } from '@/lib/auth/server';

const escapeLike = (s: string) => s.replace(/[\\%_]/g, '\\$&');

export async function GET(req: NextRequest) {
  const { data: session } = await auth.getSession();
  const authUser = session?.user;

  if (!authUser) return NextResponse.json([]);

  const kind = req.nextUrl.searchParams.get('kind');
  const q = escapeLike((req.nextUrl.searchParams.get('q') ?? '').trim().toLowerCase().slice(0, 30));
  if (!q) return NextResponse.json([]);

  if (kind === 'user') {
    const rows = await db
      .select({ id: userProfile.userId, label: userProfile.username })
      .from(userProfile)
      .where(ilike(userProfile.username, `%${q}%`))
      // Prefix matches first, then alphabetical
      .orderBy(sql`lower(${userProfile.username}) NOT LIKE ${q + '%'}`, asc(userProfile.username))
      .limit(8);
    return NextResponse.json(rows);
  }

  if (kind === 'tag') {
    const rows = await db
      .select({ id: hashtag.id, label: hashtag.label })
      .from(hashtag)
      .where(ilike(hashtag.label, `%${q}%`))
      .orderBy(sql`${hashtag.label} NOT LIKE ${q + '%'}`, asc(hashtag.label))
      .limit(8);
    return NextResponse.json(rows);
  }

  return NextResponse.json([], { status: 400 });
}
