import { createHmac } from 'node:crypto';

import { addMinutes } from 'date-fns';
import { lt, sql } from 'drizzle-orm';
import { headers } from 'next/headers';
import 'server-only';

import { db } from '@/db/drizzle';
import { rateLimit } from '@/db/schema';

type Limit = { name: string; max: number; minutes: number };

/** Counts this request, and returns true if the visitor is over the limit. */
export async function isRateLimited({ name, max, minutes }: Limit): Promise<boolean> {
  const ip = (await headers()).get('x-nf-client-connection-ip') ?? 'unknown';

  // Store a keyed hash, not the IP address itself
  const key = createHmac('sha256', process.env.SESSION_TOKEN!)
    .update(`${name}:${ip}`)
    .digest('hex');
  const now = new Date();

  await db.delete(rateLimit).where(lt(rateLimit.expiresAt, now));

  const [row] = await db
    .insert(rateLimit)
    .values({ key, expiresAt: addMinutes(now, minutes) })
    .onConflictDoUpdate({
      target: rateLimit.key,
      set: { count: sql`${rateLimit.count} + 1` },
    })
    .returning({ count: rateLimit.count });

  return row.count > max;
}
