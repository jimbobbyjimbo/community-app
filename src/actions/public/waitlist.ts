'use server';

import { flatten, safeParse } from 'valibot';

import { db } from '@/db/drizzle';
import { waitlistUser } from '@/db/schema/waitlist';
import { isRateLimited } from '@/lib/auth/rate-limit';
import { isHuman } from '@/lib/auth/turnstile';
import { resend } from '@/lib/clients/resend';
import { WaitlistActionState, WaitlistOutput, WaitlistSchema } from '@/lib/definitions/auth';

type TypeProps = 'citizen' | 'expert';

function isUniqueViolation(e: unknown) {
  const err = e as { code?: string; cause?: { code?: string } } | null;
  return err?.code === '23505' || err?.cause?.code === '23505';
}

const FROM = process.env.NOREPLY_EMAIL;

export async function submitWaitlist(
  _prevState: WaitlistActionState,
  { token, ...values }: WaitlistOutput & { token: string },
): Promise<WaitlistActionState> {
  if (!FROM)
    return {
      ok: false,
      message: 'Environment variables missing.',
    };

  const valid = safeParse(WaitlistSchema, values);

  if (!valid.success) {
    const flatErrors = flatten<typeof WaitlistSchema>(valid.issues).nested;
    return {
      ok: false,
      message: '',
      errors: flatErrors,
    };
  }

  const data = valid.output;

  try {
    if (await isRateLimited({ name: 'waitlist', max: 20, minutes: 60 }))
      return { ok: false, message: 'Too many attempts. Please try again in an hour.' };

    if (!(await isHuman(token)))
      return { ok: false, message: "We couldn't confirm you're human. Please try again." };

    await db.insert(waitlistUser).values({
      email: data.email,
      status: 'signed_up',
      type: data.type as TypeProps,
    });
  } catch (e) {
    if (isUniqueViolation(e)) return { ok: false, message: 'You are already on the waitlist!' };
    console.error('Waitlist error:', e);
    return { ok: false, message: 'An error occurred adding you to the waitlist.' };
  }

  // They're on the list now, so a failed email shouldn't look like a failed sign-up
  try {
    const { error } = await resend.emails.send({
      from: FROM,
      to: [data.email],
      subject: 'You are on The Plankton Project waitlist!',
      template: { id: 'waitlist' },
    });
    if (error) console.error('Resend error:', error);
  } catch (e) {
    console.error('Resend error:', e);
  }

  return { ok: true, message: 'Successfully added to waitlist' };
}
