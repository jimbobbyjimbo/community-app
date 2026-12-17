import 'server-only';
import sharp from 'sharp';

import { readCapped, safeFetch } from '@/lib/auth/safe-fetch';
import { publicFiles } from '@/lib/clients/media';
import type { FolderType, UploadResult } from '@/lib/types';
import {
  IMAGE_FORMATS,
  IMAGE_MAX_BYTES,
  LINK_MAX_BYTES,
  imageFormatError,
  imageSizeError,
} from '@/utils/files';

const opts = { contentType: 'image/webp', cacheControl: 'public, max-age=31536000, immutable' };

export type LinkImage = { key: string; layout: 'large' | 'compact' };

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

export async function storeLinkImage(src: string): Promise<LinkImage | null> {
  try {
    const fetched = await safeFetch(src, 'image/*');
    if (!fetched?.res.headers.get('content-type')?.startsWith('image/')) return null;

    const { buf, truncated } = await readCapped(fetched.res, LINK_MAX_BYTES);
    if (truncated) return null;

    const img = sharp(buf, { limitInputPixels: 40_000_000 }); // guards against decompression bombs
    const meta = await img.metadata();
    if (!meta.format || !IMAGE_FORMATS.has(meta.format) || !meta.width) return null;

    const layout = meta.width >= 450 ? 'large' : 'compact';
    const size = layout === 'large' ? { width: 900, height: 420 } : { width: 160, height: 160 };
    const out = await img
      .rotate()
      .resize({ ...size, fit: 'cover', withoutEnlargement: true })
      .webp({ quality: 75 })
      .toBuffer();

    const key = `links/${crypto.randomUUID()}.webp`;
    await publicFiles.upload(key, out, opts);
    return { key, layout };
  } catch {
    return null;
  }
}
