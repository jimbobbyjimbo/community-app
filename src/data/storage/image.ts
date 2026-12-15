import 'server-only';
import sharp from 'sharp';

import { publicFiles } from '@/lib/clients/media';
import type { FolderType, UploadResult } from '@/lib/types';
import { IMAGE_FORMATS, IMAGE_MAX_BYTES, imageFormatError, imageSizeError } from '@/utils/files';

export async function processImage(
  file: FormDataEntryValue | null,
  folder: FolderType,
  s3Key: string,
): Promise<UploadResult> {
  if (!(file instanceof File) || file.size === 0) return { ok: true, key: null, small: null };
  if (file.size > IMAGE_MAX_BYTES) return { ok: false, error: imageSizeError };
  if (!folder) return { ok: false, error: 'Folder was missing' };

  const input = Buffer.from(await file.arrayBuffer());

  let output: Buffer;
  try {
    const meta = await sharp(input).metadata();
    if (!meta.format || !IMAGE_FORMATS.has(meta.format)) {
      return { ok: false, error: imageFormatError };
    }
    if (folder == 'avatars') {
      output = await sharp(input)
        .rotate()
        .resize(512, 512, { fit: 'cover' })
        .webp({ quality: 80 })
        .toBuffer();
    } else {
      output = await sharp(input).webp({ quality: 80 }).toBuffer();
    }
  } catch {
    return { ok: false, error: "That file couldn't be read as an image." };
  }

  const smPx = folder === 'avatars' ? 96 : 128;

  const key = `${folder}/${s3Key}.webp`;
  const small = `${folder}/${s3Key}-${smPx}.webp`;
  const smallBuffer = await sharp(output)
    .resize(smPx, smPx, { fit: 'cover' })
    .webp({ quality: 75 })
    .toBuffer();
  const opts = { contentType: 'image/webp', cacheControl: 'public, max-age=31536000, immutable' };
  await Promise.all([
    publicFiles.upload(key, output, opts),
    publicFiles.upload(small, smallBuffer, opts),
  ]);
  return { ok: true, key, small };
}

export function assetUrl(key: string | null) {
  const URL = process.env.NEON_ENDPOINT_URL_S3;

  if (!URL) {
    console.log('Missing NEON_ENDPOINT_URL_S3');
    return null;
  }

  if (!key) return null;
  return `${URL}/assets/${key}`;
}
