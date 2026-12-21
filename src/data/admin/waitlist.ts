import { cacheTag } from 'next/cache';

import { dbr } from '@/db/drizzle';
import 'server-only';

export async function getWaitlist() {
  'use cache';
  cacheTag('waitlist');
  const waitlist = await dbr.query.waitlistUser.findMany({
    orderBy: { createdAt: 'desc', id: 'desc' },
  });
  return waitlist;
}

export type Waitlist = Awaited<ReturnType<typeof getWaitlist>>[number];
