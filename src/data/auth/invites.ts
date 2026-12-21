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
    email: invite.email,
  };
}

export async function fetchEmail(token: string) {
  const invite = await checkInviteToken(token);

  if (!invite) return { inviteOk: false, message: 'This invitation is invalid.' };
  if (invite.usedAt && invite.usedAt < new Date())
    return { inviteOk: false, message: 'This invitation has already been used.' };
  if (invite.expiresAt < new Date())
    return { inviteOk: false, message: 'This invitation has expired.' };

  const [claimed] = await db
    .update(invitation)
    .set({ usedAt: new Date() })
    .where(and(eq(invitation.id, invite.id), isNull(invitation.usedAt)))
    .returning({ id: invitation.id });

  if (!claimed.id) return { inviteOk: false, message: 'Something went wrong.' };

  return { inviteOk: true, email: invite.email, message: 'Success' };
}
