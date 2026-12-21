import { cacheTag } from 'next/cache';

import { dbr } from '@/db/drizzle';
import 'server-only';

export async function getInvitations() {
  'use cache';
  cacheTag('invitations');
  const invites = await dbr.query.invitation.findMany({
    columns: {
      id: true,
      email: true,
      emailError: true,
      expiresAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc', id: 'desc' },
  });
  return invites;
}

export type Invitations = Awaited<ReturnType<typeof getInvitations>>[number];
