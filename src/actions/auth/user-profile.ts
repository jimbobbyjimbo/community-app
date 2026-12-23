'use server';

import { randomUUID } from 'crypto';

import { eq } from 'drizzle-orm';
import * as v from 'valibot';

import { getInvitedType } from '@/data/auth/invites';
import { updateUserProfile } from '@/data/revalidations';
import { processImageFile } from '@/data/storage/image';
import { db, dbr } from '@/db/drizzle';
import { userProfile } from '@/db/schema/user';
import { verifySession } from '@/lib/auth/dal';
import { publicFiles } from '@/lib/clients/media';
import {
  ProfileSchema,
  type ProfileActionState,
  type ProfileOutputType,
} from '@/lib/definitions/profile';

function validate(values: ProfileOutputType) {
  // Always re-validate on the server: client validation can be bypassed.
  const result = v.safeParse(ProfileSchema, values);
  if (result.success) return { ok: true as const, data: result.output };
  return {
    ok: false as const,
    state: {
      message: 'There were issues with the form. Please check and try again.',
      errors: v.flatten<typeof ProfileSchema>(result.issues).nested,
    } satisfies ProfileActionState,
  };
}

/** Postgres unique-violation (23505); Drizzle may wrap the driver error in `cause`. */
function isUniqueViolation(e: unknown) {
  const err = e as { code?: string; cause?: { code?: string } } | null;
  return err?.code === '23505' || err?.cause?.code === '23505';
}

const USERNAME_TAKEN: ProfileActionState = {
  message: 'That username has just been taken. Please choose another.',
  errors: { username: ['That username is already taken'] },
};

export async function newProfile(
  _prev: ProfileActionState,
  values: ProfileOutputType,
): Promise<ProfileActionState> {
  const { userId, email } = await verifySession();

  const validated = validate(values);
  if (!validated.ok) return validated.state;
  const data = validated.data;

  const invitedAs = email ? await getInvitedType(email) : null;

  const id = randomUUID();
  const s3Key = `${userId}/${id}`;

  const avatar = await processImageFile(data.avatar ?? null, 'avatars', s3Key);
  if (!avatar.ok) return { errors: { avatar: [avatar.error] } };

  try {
    await db.insert(userProfile).values({
      role: invitedAs === 'expert' ? 'expert' : 'member',
      userId,
      username: data.username,
      avatarKey: avatar.key ? avatar.key : null,
      avatarSmallKey: avatar.small ? avatar.small : null,
      bio: data.bio,
      region: data.region,
    });
  } catch (e) {
    if (avatar.key) await publicFiles.delete(avatar.key);
    if (avatar.small) await publicFiles.delete(avatar.small);
    if (isUniqueViolation(e)) return USERNAME_TAKEN;
    throw e;
  }

  await updateUserProfile();
  return { ok: true, message: 'Profile created.' };
}

export async function updateProfile(
  _prev: ProfileActionState,
  values: ProfileOutputType,
): Promise<ProfileActionState> {
  const { userId } = await verifySession();

  const validated = validate(values);
  if (!validated.ok) return validated.state;
  const data = validated.data;

  const id = randomUUID();
  const s3Key = `${userId}/${id}`;

  const avatar = await processImageFile(data.avatar ?? null, 'avatars', s3Key);
  if (!avatar.ok) return { errors: { avatar: [avatar.error] } };

  const existing = await dbr.query.userProfile.findFirst({
    where: { userId },
  });

  try {
    await db
      .update(userProfile)
      .set({
        username: data.username,
        bio: data.bio,
        region: data.region,
        ...(avatar.key && { avatarKey: avatar.key }),
        ...(avatar.small && { avatarSmallKey: avatar.small }),
      })
      .where(eq(userProfile.userId, userId));
  } catch (e) {
    if (avatar.key) await publicFiles.delete(avatar.key);
    if (avatar.small) await publicFiles.delete(avatar.small);
    if (isUniqueViolation(e)) return USERNAME_TAKEN;
    throw e;
  }

  if (avatar.key && existing?.avatarKey) {
    await publicFiles.delete(existing.avatarKey).catch(() => {}); // non-fatal
  }
  if (avatar.small && existing?.avatarSmallKey) {
    await publicFiles.delete(existing.avatarSmallKey).catch(() => {}); // non-fatal
  }

  await updateUserProfile();
  return { ok: true, message: 'Profile saved.' };
}
