import 'server-only';
import sharp, { type OutputInfo } from 'sharp';

import { readCapped, safeFetch } from '@/lib/auth/safe-fetch';
import { mediaFiles, publicFiles } from '@/lib/clients/media';
import {
  IMAGE_FORMATS,
  IMAGE_MAX_BYTES,
  LINK_MAX_BYTES,
  VARIANTS,
  imageFormatError,
  imageSizeError,
} from '@/utils/files';

const opts = {
  contentType: 'image/webp',
  cacheControl: 'public, max-age=31536000, s-maxage=86400, immutable',
};

export type LinkImage = { key: string; layout: 'large' | 'compact' };

export type ImageFolder = keyof typeof VARIANTS; // 'avatars' | 'images' only

export type ImageResult =
  | { ok: true; key: string; small: string; width: number; height: number }
  | { ok: false; error: string };

/* CORE: bytes in, keys out. Knows nothing about forms or buckets. */
async function processImageBuffer(
  input: Buffer,
  folder: ImageFolder,
  s3Key: string,
): Promise<ImageResult> {
  const v = VARIANTS[folder];
  if (input.byteLength > v.maxBytes) return { ok: false, error: v.sizeError };

  let main: { data: Buffer; info: OutputInfo };
  let small: Buffer;
  try {
    const img = sharp(input, { limitInputPixels: 40_000_000 }); // both folders
    const meta = await img.metadata();
    if (!meta.format || !IMAGE_FORMATS.has(meta.format))
      return { ok: false, error: imageFormatError };

    main = await img
      .rotate()
      .resize(v.main)
      .webp({ quality: 80 })
      .toBuffer({ resolveWithObject: true });
    small = await sharp(main.data).resize(v.small).webp({ quality: 75 }).toBuffer();
  } catch {
    return { ok: false, error: "That file couldn't be read as an image." };
  }

  const key = `${folder}/${s3Key}.webp`;
  const smallKey = `${folder}/${s3Key}-${v.small.width}.webp`;
  await Promise.all([
    publicFiles.upload(key, main.data, opts),
    publicFiles.upload(smallKey, small, opts),
  ]);
  return { ok: true, key, small: smallKey, width: main.info.width, height: main.info.height };
}

/* WRAPPER 1: a File from a Server Action body (avatars, under the 4MB body limit). */
export async function processImageFile(
  file: FormDataEntryValue | null,
  folder: ImageFolder,
  s3Key: string,
) {
  if (!(file instanceof File) || file.size === 0)
    return { ok: true, key: null, small: null } as const;
  const v = VARIANTS[folder];
  if (file.size > v.maxBytes) return { ok: false, error: v.sizeError } as const; // before reading it into memory
  return processImageBuffer(Buffer.from(await file.arrayBuffer()), folder, s3Key);
}

/* WRAPPER 2: a pending upload in the private bucket (post images, at publish). */
export async function processImageObject(
  pendingKey: string,
  mediaId: string,
): Promise<ImageResult> {
  const info = await mediaFiles.head(pendingKey); // check the size before downloading
  if (info.size > IMAGE_MAX_BYTES) return { ok: false, error: imageSizeError };
  const file = await mediaFiles.download(pendingKey);
  return processImageBuffer(Buffer.from(await file.arrayBuffer()), 'images', mediaId);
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
