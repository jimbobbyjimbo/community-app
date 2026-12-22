'use server';

import { add } from 'date-fns';
import { and, eq, isNotNull, isNull } from 'drizzle-orm';

import { updateWaitlist } from '@/data/revalidations';
import { db, dbp } from '@/db/drizzle';
import { invitation, waitlistUser } from '@/db/schema';
import { verifyAdmin } from '@/lib/auth/dal';
import { createToken } from '@/lib/auth/tokens';
import { resend } from '@/lib/clients/resend';

const FROM = process.env.AUTH_EMAIL;
const BASE_URL = process.env.BASE_URL;

export async function sendInvitation(id: string) {
  if (!FROM || !BASE_URL)
    return {
      ok: false,
      message: 'Environment variables missing.',
    };
  const { userId } = await verifyAdmin();
  try {
    if (!id) return { ok: false, message: 'Missing the ID field.' };

    const waitUser = await db
      .select({ email: waitlistUser.email, type: waitlistUser.type })
      .from(waitlistUser)
      .where(eq(waitlistUser.id, id))
      .limit(1);

    const invitee = waitUser[0];

    if (!invitee) return { ok: false, message: `No user with ID ${id} was found.` };

    const [joined] = await db
      .select({ id: invitation.id })
      .from(invitation)
      .where(and(eq(invitation.email, invitee.email), isNotNull(invitation.usedAt)))
      .limit(1);

    if (joined) return { ok: false, message: 'This person has already joined.' };

    const { token, tokenHash } = createToken();
    const expiresAt = add(new Date(), { days: 5 });

    const inviteUrl = `${BASE_URL}/auth/invite?token=${token}`;

    const invite = await dbp.transaction(async (tx) => {
      await tx
        .update(invitation)
        .set({ revokedAt: new Date() })
        .where(
          and(
            eq(invitation.email, invitee.email),
            isNull(invitation.usedAt),
            isNull(invitation.revokedAt),
          ),
        );
      const inviteUser = await tx
        .insert(invitation)
        .values({
          email: invitee.email,
          type: invitee.type,
          tokenHash,
          waitlistUserId: id,
          invitedById: userId,
          expiresAt,
        })
        .returning({ id: invitation.id });
      await tx.update(waitlistUser).set({ status: 'invite_sent' }).where(eq(waitlistUser.id, id));
      return { id: inviteUser[0].id };
    });

    if (!invite.id) return { ok: false, message: 'Error creating new invitation record.' };

    const { error } = await resend.emails.send({
      from: FROM,
      to: [invitee.email],
      subject: 'Your invitation to The Plankton Project Community 🎟️',
      template: {
        id: 'invitation',
        variables: {
          URL: inviteUrl,
          DATE: expiresAt.toString(),
        },
      },
    });

    if (error) {
      console.error('Resend error:', error);
      await db
        .update(invitation)
        .set({ emailError: error.message })
        .where(eq(invitation.id, invite.id));
      await updateWaitlist();
      return { ok: false, message: error.message };
    }

    await updateWaitlist();

    return { ok: true, message: 'Invitation sent successfully.' };
  } catch (err) {
    console.error('Unexpected error:', err);
    return { ok: false, message: 'Failed to send invitation.' };
  }
}

export async function rejectInvitation(id: string) {
  await verifyAdmin();
  try {
    if (!id) return { ok: false, message: 'Missing the ID field.' };

    const waitUser = await db
      .select({ email: waitlistUser.email, type: waitlistUser.type })
      .from(waitlistUser)
      .where(eq(waitlistUser.id, id))
      .limit(1);

    const invitee = waitUser[0];

    if (!invitee) return { ok: false, message: `No user with ID ${id} was found.` };

    const [joined] = await db
      .select({ id: invitation.id })
      .from(invitation)
      .where(and(eq(invitation.email, invitee.email), isNotNull(invitation.usedAt)))
      .limit(1);

    if (joined) return { ok: false, message: 'This person has already joined.' };

    try {
      await dbp.transaction(async (tx) => {
        await tx
          .delete(invitation)
          .where(
            and(
              eq(invitation.email, invitee.email),
              isNull(invitation.usedAt),
              isNull(invitation.revokedAt),
            ),
          );
        await tx
          .update(waitlistUser)
          .set({ status: 'rejected' })
          .where(eq(waitlistUser.id, id))
          .returning({ id: waitlistUser.id });
      });
    } catch (err) {
      console.log(err);
      await updateWaitlist();
      return { ok: false, message: 'Failed to reject' };
    }

    await updateWaitlist();

    return { ok: true, message: 'Invitation rejected.' };
  } catch (err) {
    console.error('Unexpected error:', err);
    return { ok: false, message: 'Failed to reject.' };
  }
}
