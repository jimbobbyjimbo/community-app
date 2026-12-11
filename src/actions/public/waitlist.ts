'use server';

import { clerkClient } from '@clerk/nextjs/server';
import { flatten, safeParse } from 'valibot';

import { db } from '@/db/drizzle';
import { waitlistUser } from '@/db/schema/waitlist';
import { WaitlistActionState, WaitlistData, waitlistSchema } from '@/lib/definitions/auth';

type TypeProps = 'citizen' | 'expert';

function isUniqueViolation(e: unknown) {
  const err = e as { code?: string; cause?: { code?: string } } | null;
  return err?.code === '23505' || err?.cause?.code === '23505';
}

export async function submitWaitlist(
  _prevState: WaitlistActionState,
  values: WaitlistData,
): Promise<WaitlistActionState> {
  const valid = safeParse(waitlistSchema, values);

  if (!valid.success) {
    const flatErrors = flatten<typeof waitlistSchema>(valid.issues).nested;
    return {
      ok: false,
      message: '',
      valErrors: flatErrors,
    };
  }

  const data = valid.output;

  const client = await clerkClient();

  const response = await client.waitlistEntries.create({
    emailAddress: data.email,
    notify: true,
  });

  if (!response.id) {
    return {
      ok: false,
      message: 'Issues with adding user to the waitlist.',
    };
  }

  try {
    await db.insert(waitlistUser).values({
      email: response.emailAddress,
      status: response.status,
      type: data.type as TypeProps,
    });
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
