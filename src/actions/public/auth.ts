'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { flatten, parse, safeParse } from 'valibot';

import { checkInviteToken, setInviteUsed } from '@/data/auth/invites';
import { prefsFromDb } from '@/data/user-prefs';
import { isRateLimited } from '@/lib/auth/rate-limit';
import { auth } from '@/lib/auth/server';
import { saveSession } from '@/lib/auth/session';
import { isHuman } from '@/lib/auth/turnstile';
import type {
  ForgotActionState,
  ForgotOutput,
  ResetOutput,
  SignInOutput,
  SignUpOutput,
} from '@/lib/definitions/auth';
import {
  ForgotPasswordSchema,
  ResetPasswordSchema,
  SignInSchema,
  SignUpSchema,
} from '@/lib/definitions/auth';
import { COOKIE_OPTS_YEAR } from '@/utils/cookies';
import { PREFS_COOKIE } from '@/utils/prefs';

export async function invitesignup(values: SignUpOutput, token: string) {
  const validated = parse(SignUpSchema, values);

  if (!validated)
    return { success: false, error: 'There were issues with the form. Please try again.' };

  if (!token) return { success: false, error: 'No valid token provided.' };

  const invite = await checkInviteToken(token);
  if (!invite || invite.expiresAt < new Date() || invite.email !== validated.email) {
    return { success: false, error: 'This invitation is invalid or has expired.' };
  }

  if (invite.revokedAt || invite.usedAt) {
    return { success: false, error: 'This invitation has already been used or revoked.' };
  }

  try {
    const { error } = await auth.signUp.email({
      name: validated.name,
      email: validated.email,
      password: validated.password,
      callbackURL: `${process.env.BASE_URL}/auth/sign-in?verified=1`,
    });

    if (error) {
      return { success: false, error: error.message || 'Failed to create account.' };
    }
    await setInviteUsed(invite.id);
  } catch (e) {
    console.error('inviteSignup failed:', e);
    return { success: false, error: 'Failed to create account.' };
  }
  redirect('/auth/check-email?type=create');
}

export async function signin(values: SignInOutput) {
  const validated = parse(SignInSchema, values);

  if (!validated) return { error: 'There were issues with the form. Please try again.' };

  const { data, error } = await auth.signIn.email({
    email: validated.email,
    password: validated.password,
  });

  if (error) {
    return { error: error.message || 'Failed to sign in. Try again' };
  }

  await saveSession({
    userId: data.user.id,
    email: data.user.email,
    verifiedEmail: data.user.emailVerified,
  });

  try {
    const prefs = await prefsFromDb(data.user.id);
    (await cookies()).set(PREFS_COOKIE, JSON.stringify(prefs), COOKIE_OPTS_YEAR);
  } catch (err) {
    console.error('Could not set prefs cookie:', err); // don't block sign-in
  }

  redirect('/feed');
}

export async function forgotPassword(
  _prevState: ForgotActionState,
  { token, ...values }: ForgotOutput & { token: string },
): Promise<ForgotActionState> {
  const valid = safeParse(ForgotPasswordSchema, values);

  if (!valid.success) {
    const flatErrors = flatten<typeof ForgotPasswordSchema>(valid.issues).nested;
    return {
      ok: false,
      message: '',
      errors: flatErrors,
    };
  }

  const data = valid.output;

  const URL = process.env.BASE_URL!;
  if (!URL) {
    console.error('The BASE_URL variable is missing.');
    return { ok: false, message: 'There were issues with the form. Please contact support.' };
  }

  try {
    if (await isRateLimited({ name: 'forgot-password', max: 20, minutes: 60 }))
      return { ok: false, message: 'Too many attempts. Please try again in an hour.' };

    if (!(await isHuman(token)))
      return { ok: false, message: "We couldn't confirm you're human. Please try again." };

    const { error } = await auth.requestPasswordReset({
      email: data.email,
      redirectTo: `${URL}/auth/reset-password`,
    });

    if (error) {
      return { ok: false, message: error.message || 'Failed to send a reset link. Try again' };
    }
  } catch (err) {
    console.error(err);
    return { ok: false, message: 'Failed to send a reset link. Try again' };
  }

  redirect('/auth/check-email?type=reset');
}

export async function resetPassword(values: ResetOutput, token: string) {
  const validated = parse(ResetPasswordSchema, values);
  if (!validated || !token) {
    return { error: 'There were issues with the form. Please try again.' };
  }

  const { error } = await auth.resetPassword({ newPassword: validated.password, token });

  if (error) {
    console.error('resetPassword failed:', error);
    return { error: 'This link has expired or already been used. Please request a new one.' };
  }

  redirect('/auth/sign-in');
}
