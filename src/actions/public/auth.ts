'use server';

import { redirect } from 'next/navigation';
import { parse } from 'valibot';

import { checkInviteToken, setInviteUsed } from '@/data/auth/invites';
import { auth } from '@/lib/auth/server';
import { saveSession } from '@/lib/auth/session';
import type { SignInOutput, SignUpOutput } from '@/lib/definitions/auth';
import { SignInSchema, SignUpSchema } from '@/lib/definitions/auth';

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
    });

    if (error) {
      return { success: false, error: error.message || 'Failed to create account.' };
    }
    await setInviteUsed(invite.id);
  } catch (e) {
    console.error('inviteSignup failed:', e);
    return { success: false, error: 'Failed to create account.' };
  }
  redirect('/auth/sign-in');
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

  const sessionData = {
    userId: data.user.id,
    email: data.user.email,
    emailVerified: data.user.emailVerified,
  };

  await saveSession(sessionData);
  redirect('/feed');
}
