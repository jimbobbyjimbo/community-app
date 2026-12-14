'use server';

import { flatten, safeParse } from 'valibot';

import { db } from '@/db/drizzle';
import { waitlistUser } from '@/db/schema/waitlist';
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
  values: WaitlistOutput,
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
    await db.insert(waitlistUser).values({
      email: data.email,
      status: 'signed_up',
      type: data.type as TypeProps,
    });
    const { error } = await resend.emails.send({
      from: FROM,
      to: [data.email],
      subject: 'You are on The Plankton Project waitlist!',
      template: {
        id: 'waitlist',
      },
    });

    if (error) {
      console.error('Resend error:', error);
      return { ok: false, message: error.message };
    }
  } catch (e: unknown) {
    if (e instanceof Error) {
      if (isUniqueViolation(e)) {
        return {
          ok: false,
          message: 'You are already on the waitlist!',
        };
      } else {
        return {
          ok: false,
          message: e.message,
        };
      }
    } else {
      return {
        ok: false,
        message: 'An unknown error occurred.',
      };
    }
  }

  return {
    ok: true,
    message: 'Successfully added to waitlist',
  };
}
