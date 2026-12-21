import { and, eq, isNull } from 'drizzle-orm';
import 'server-only';

import { db, dbr } from '@/db/drizzle';
import { invitation } from '@/db/schema/waitlist';
import { hashToken } from '@/lib/auth/tokens';

export async function checkInviteToken(token: string) {
  const invite = await dbr.query.invitation.findFirst({
    where: { tokenHash: hashToken(token) },
  });

  if (!invite) {
    return null;
  }

  return {
    id: invite.id,
    usedAt: invite.usedAt,
    expiresAt: invite.expiresAt,
    revokedAt: invite.revokedAt,
    email: invite.email,
  };
}

export async function fetchEmail(token: string) {
  const invite = await checkInviteToken(token);

  if (!invite) return { inviteOk: false, message: 'This invitation is invalid.' };
  if (invite.usedAt && invite.usedAt < new Date())
    return { inviteOk: false, message: 'This invitation has already been used.' };
  if (invite.revokedAt)
    return { inviteOk: false, message: 'This invitation has been replaced or cancelled.' };
  if (invite.expiresAt < new Date())
    return { inviteOk: false, message: 'This invitation has expired.' };

  return { inviteOk: true, email: invite.email, message: 'Success' };
}

export async function setInviteUsed(inviteId: string) {
  const [claimed] = await db
    .update(invitation)
    .set({ usedAt: new Date() })
    .where(and(eq(invitation.id, inviteId), isNull(invitation.usedAt)))
    .returning({ id: invitation.id });

  if (!claimed) {
    console.error('Something went wrong with setInviteUsed.');
    return { inviteUsed: false };
  }

  return { inviteUsed: true };
}

export async function hasActiveInvite(email: string) {
  const invite = await dbr.query.invitation.findFirst({
    where: {
      email: email.toLowerCase(),
      usedAt: { isNull: true },
      revokedAt: { isNull: true },
      expiresAt: { gt: new Date() },
    },
    columns: { id: true },
  });
  return !!invite;
}

export async function getInvitedType(email: string) {
  const invite = await dbr.query.invitation.findFirst({
    where: { email: email.toLowerCase(), usedAt: { isNotNull: true } },
    columns: { type: true },
  });
  return invite?.type ?? null;
}
