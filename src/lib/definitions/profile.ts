import * as v from 'valibot';

import {
  AVATAR_MAX_BYTES,
  avatarSizeError,
  IMAGE_MIME_TYPES,
  imageFormatError,
} from '@/utils/files';
import { USERNAME_REGEX } from '@/utils/regex';

export const ProfileSchema = v.object({
  // Optional: editing a profile without choosing a new picture must still validate.
  avatar: v.optional(
    v.pipe(
      v.file(),
      v.mimeType([...IMAGE_MIME_TYPES], imageFormatError),
      v.maxSize(AVATAR_MAX_BYTES, avatarSizeError),
    ),
  ),
  username: v.pipe(
    v.string(),
    v.nonEmpty('You need to provide a username'),
    v.minLength(3, 'Minimum of 3 characters'),
    v.maxLength(30, 'Maximum of 30 characters'),
    v.regex(USERNAME_REGEX, 'Usernames can only contain letters, numbers, hyphens and underscores'),
  ),
  // Optional with '' default: untouched empty fields arrive as undefined from Formisch.
  bio: v.optional(v.pipe(v.string(), v.maxLength(80, 'Maximum of 80 characters')), ''),
  region: v.optional(v.string(), ''),
});

export type ProfileInputType = v.InferInput<typeof ProfileSchema>;
export type ProfileOutputType = v.InferOutput<typeof ProfileSchema>;

export type ProfileActionState = {
  ok?: boolean;
  message?: string;
  errors?: Partial<Record<'avatar' | 'username' | 'bio' | 'region', [string, ...string[]]>>;
} | null;
