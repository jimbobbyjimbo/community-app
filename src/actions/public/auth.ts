'use server';

import { redirect } from 'next/navigation';
import 'server-only';
import { parse } from 'valibot';

import { auth } from '@/lib/auth/server';
import type { SignInOutput, SignUpOutput } from '@/lib/definitions/auth';
import { SignInSchema, SignUpSchema } from '@/lib/definitions/auth';

export async function signup(values: SignUpOutput) {
  const validated = parse(SignUpSchema, values);

  if (!validated) return { error: 'There were issues with the form. Please try again.' };

  const { error } = await auth.signUp.email({
    name: validated.name,
    email: validated.email,
    password: validated.password,
  });

  if (error) {
    return { error: error.message || 'Failed to create account' };
  }
  redirect('/check-email');
}

export async function signin(values: SignInOutput) {
  const validated = parse(SignInSchema, values);

  if (!validated) return { error: 'There were issues with the form. Please try again.' };

  const { error } = await auth.signIn.email({
    email: validated.email,
    password: validated.password,
  });

  if (error) {
    return { error: error.message || 'Failed to sign in. Try again' };
  }
  redirect('/feed');
}

export async function signout() {
  await auth.signOut();
  redirect('/auth/sign-in');
}
