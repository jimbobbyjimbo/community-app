'use server';

import { revalidatePath, revalidateTag } from 'next/cache';

export async function updateUserPrefs() {
  revalidatePath('/feed');
  revalidateTag('user_prefs', 'max');
}

export async function updateUserProfile() {
  revalidatePath('/feed/account');
  revalidateTag('user_profile', 'max');
}

export async function updateWaitlist() {
  revalidatePath('/feed/admin');
  revalidateTag('waitlist', 'max');
}

export async function updateInivtations() {
  revalidatePath('/feed/admin');
  revalidateTag('invitations', 'max');
}
