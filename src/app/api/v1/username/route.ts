import { eq } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';

import { db } from '@/db/drizzle';
import { userProfile } from '@/db/schema';

export async function GET(req: NextRequest) {
  const u = req.nextUrl.searchParams.get('u')?.trim();
  if (!u || u.length < 3) {
    return NextResponse.json({ error: 'Invalid username' }, { status: 400 });
  }

  const existing = await db
    .select({ id: userProfile.id })
    .from(userProfile)
    .where(eq(userProfile.username, u))
    .limit(1);

  return NextResponse.json({ taken: existing.length > 0 });
}
