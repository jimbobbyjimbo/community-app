import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import 'server-only';
import sharp from 'sharp';

import { MEDIA_BUCKET, s3 } from '@/lib/clients/s3';
import { IMAGE_FORMATS } from '@/utils/files';

export const pendingKey = (userId: string, id: string, suffix = '') =>
  `pending/${userId}/${id}${suffix}`;

export async function presignUpload(key: string, mimeType: string, maxBytes: number) {
  const { url, fields } = await createPresignedPost(s3, {
    Bucket: MEDIA_BUCKET,
    Key: key,
    Expires: 300,
    Fields: { 'Content-Type': mimeType },
    Conditions: [
      ['content-length-range', 1, maxBytes],
      ['eq', '$Content-Type', mimeType],
    ],
  });
  return { url, fields };
}

export async function headPending(key: string) {
  try {
    const h = await s3.send(new HeadObjectCommand({ Bucket: MEDIA_BUCKET, Key: key }));
    return { size: h.ContentLength ?? 0, contentType: h.ContentType ?? '' };
  } catch {
    return null; // nothing there so browser upload didn't finish
  }
}

async function readPending(key: string, range?: string) {
  const res = await s3.send(new GetObjectCommand({ Bucket: MEDIA_BUCKET, Key: key, Range: range }));
  return Buffer.from(await res.Body!.transformToByteArray());
}

export async function deletePending(keys: (string | null | undefined)[]) {
  await Promise.allSettled(
    keys
      .filter((k): k is string => !!k)
      .map((Key) => s3.send(new DeleteObjectCommand({ Bucket: MEDIA_BUCKET, Key }))),
  );
}

export async function signedPendingUrl(key: string | null) {
  if (!key) return null;
  return getSignedUrl(s3, new GetObjectCommand({ Bucket: MEDIA_BUCKET, Key: key }), {
    expiresIn: 3600,
  });
}

/** Decodes the real image, not a claimed one from browser. */
export async function inspectImage(key: string) {
  const meta = await sharp(await readPending(key), { limitInputPixels: 40_000_000 }).metadata();
  if (!meta.format || !IMAGE_FORMATS.has(meta.format) || !meta.width || !meta.height) return null;
  const rotated = (meta.orientation ?? 1) >= 5; // EXIF 5–8 swap width and height
  return { width: rotated ? meta.height : meta.width, height: rotated ? meta.width : meta.height };
}

export async function inspectPoster(key: string) {
  if (!(await headPending(key))) return false;
  const meta = await sharp(await readPending(key))
    .metadata()
    .catch(() => null);
  return meta?.format === 'webp' || meta?.format === 'jpeg';
}

/* The first bytes of each file type ("magic numbers"), so a renamed file can't pass as a PDF etc. */
const ZIP = (b: Buffer) => b.readUInt32BE(0) === 0x504b0304; // docx, xlsx, pptx
const OLE = (b: Buffer) => b.subarray(0, 8).equals(Buffer.from('d0cf11e0a1b11ae1', 'hex')); // doc, xls, ppt
const TEXT = (b: Buffer) => !b.includes(0);
const SIGNATURES: Record<string, (b: Buffer) => boolean> = {
  'application/pdf': (b) => b.subarray(0, 5).toString('latin1') === '%PDF-',
  'application/rtf': (b) => b.subarray(0, 5).toString('latin1') === '{\\rtf',
  'text/plain': TEXT,
  'text/csv': TEXT,
  'application/msword': OLE,
  'application/vnd.ms-excel': OLE,
  'application/vnd.ms-powerpoint': OLE,
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ZIP,
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ZIP,
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ZIP,
  'video/mp4': (b) => b.subarray(4, 8).toString('latin1') === 'ftyp',
  'video/webm': (b) => b.readUInt32BE(0) === 0x1a45dfa3,
  'video/ogg': (b) => b.subarray(0, 4).toString('latin1') === 'OggS',
  'video/mpeg': (b) => b.readUInt32BE(0) === 0x000001ba || b.readUInt32BE(0) === 0x000001b3,
};

export async function sniffFile(key: string, mimeType: string) {
  const check = SIGNATURES[mimeType];
  if (!check) return false;
  const head = await readPending(key, 'bytes=0-511'); // only the first 512 bytes
  return head.length >= 8 && check(head);
}
