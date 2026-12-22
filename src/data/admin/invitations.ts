import { dbr } from '@/db/drizzle';
import 'server-only';

export async function getInvitations() {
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
