import 'server-only';
import sharp from 'sharp';

import { publicFiles } from '@/lib/clients/media';
import type { Author, UploadResult } from '@/lib/types';
import { AVATAR_MAX_BYTES, IMAGE_FORMATS, avatarSizeError, imageFormatError } from '@/utils/files';

export async function processAvatar(
  file: FormDataEntryValue | null,
  userId: string,
): Promise<UploadResult> {
  if (!(file instanceof File) || file.size === 0) return { ok: true, key: null, small: null };
  if (file.size > AVATAR_MAX_BYTES) return { ok: false, error: avatarSizeError };

  const input = Buffer.from(await file.arrayBuffer());

  let output: Buffer;
  try {
    const meta = await sharp(input).metadata();
    if (!meta.format || !IMAGE_FORMATS.has(meta.format)) {
      return { ok: false, error: imageFormatError };
    }
    output = await sharp(input)
      .rotate()
      .resize(512, 512, { fit: 'cover' })
      .webp({ quality: 80 })
      .toBuffer();
  } catch {
    return { ok: false, error: "That file couldn't be read as an image." };
  }

  const id = crypto.randomUUID();
  const key = `avatars/${userId}/${id}.webp`;
  const small = `avatars/${userId}/${id}-96.webp`;
  const smallBuffer = await sharp(output).resize(96, 96).webp({ quality: 75 }).toBuffer();
  const opts = { contentType: 'image/webp', cacheControl: 'public, max-age=31536000, immutable' };
  await Promise.all([
    publicFiles.upload(key, output, opts),
    publicFiles.upload(small, smallBuffer, opts),
  ]);
  return { ok: true, key, small };
}

export function avatarUrl(key: string | null) {
  const URL = process.env.NEON_ENDPOINT_URL_S3;

  if (!URL) {
    console.log('Missing NEON_ENDPOINT_URL_S3');
    return null;
  }

  if (!key) return null;
  return `${URL}/assets/${key}`;
}

export function avatar(author: Author) {
  if (author.avatarSmallKey) return avatarUrl(author.avatarSmallKey);
  if (author.avatarKey) return avatarUrl(author.avatarKey);
  return '/default-avatar.png';
}

export const authorColumns = {
  userId: true,
  username: true,
  avatarKey: true,
  avatarSmallKey: true,
  role: true,
  expertTitle: true,
} as const;
