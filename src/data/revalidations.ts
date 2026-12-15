'use server';

import { revalidatePath, updateTag } from 'next/cache';

export async function updateUserPrefs() {
  revalidatePath('/feed');
  updateTag('user_prefs');
}

export async function updateUserProfile() {
  revalidatePath('/feed/account');
  updateTag('user_profile');
}
