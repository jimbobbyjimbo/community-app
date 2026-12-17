'use server';

import { add } from 'date-fns';
import { eq } from 'drizzle-orm';

import { db } from '@/db/drizzle';
import { invitation, waitlistUser } from '@/db/schema';
import { requireUserId } from '@/lib/auth/guards';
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
  const userId = await requireUserId();
  try {
    if (!id) return { ok: false, message: 'Missing the ID field.' };

    const waitUser = await db
      .select({ email: waitlistUser.email, type: waitlistUser.type })
      .from(waitlistUser)
      .where(eq(waitlistUser.id, id))
      .limit(1);

    const invitee = waitUser[0];

    if (!invitee) return { ok: false, message: `No user with ID ${id} was found.` };

    const { token, tokenHash } = createToken();
    const expiresAt = add(new Date(), { days: 5 });

    const inviteUrl = `${BASE_URL}/invitation/${token}`;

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
      return { ok: false, message: error.message };
    }

    const invite = await db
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

    if (!invite[0].id) return { ok: false, message: 'Error creating new invitation record.' };

    return { ok: true, message: 'Invitation sent successfully.' };
  } catch (err) {
    console.error('Unexpected error:', err);
    return { ok: false, message: 'Failed to send invitation.' };
  }
}
