import * as v from 'valibot';

import {
  DOCUMENT_MAX_BYTES,
  documentSizeError,
  FILE_MIME_TYPES,
  IMAGE_MAX_BYTES,
  IMAGE_MIME_TYPES,
  imageSizeError,
  VIDEO_MAX_BYTES,
  VIDEO_MIME_TYPES,
  videoSizeError,
} from '@/utils/files';

import { UuidSchema } from './editor';

export const MAX_BYTES = {
  image: IMAGE_MAX_BYTES,
  video: VIDEO_MAX_BYTES,
  document: DOCUMENT_MAX_BYTES,
} as const;
export const POSTER_MAX_BYTES = 1024 * 1024;
export const MAX_ATTACHMENTS = 4; // placeholder until the client answers decision 4

const Filename = v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(255));
const Size = (max: number, message: string) =>
  v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(max, message));
const Int = (min: number, max: number) =>
  v.pipe(v.number(), v.integer(), v.minValue(min), v.maxValue(max));

export const UploadRequestSchema = v.variant('kind', [
  v.object({
    kind: v.literal('image'),
    mimeType: v.picklist(IMAGE_MIME_TYPES, 'Use a JPG, PNG, WebP or AVIF image.'),
    sizeBytes: Size(IMAGE_MAX_BYTES, imageSizeError),
    filename: Filename,
  }),
  v.object({
    kind: v.literal('video'),
    mimeType: v.picklist(VIDEO_MIME_TYPES, 'Use an MP4, MPEG, OGG or WebM video.'),
    sizeBytes: Size(VIDEO_MAX_BYTES, videoSizeError),
    filename: Filename,
    posterType: v.optional(v.picklist(['image/webp', 'image/jpeg'])),
  }),
  v.object({
    kind: v.literal('document'),
    mimeType: v.picklist(FILE_MIME_TYPES, 'Use a TXT, CSV, PDF, RichText or Microsoft document.'),
    sizeBytes: Size(DOCUMENT_MAX_BYTES, documentSizeError),
    filename: Filename,
  }),
]);
export type UploadRequest = v.InferInput<typeof UploadRequestSchema>;

export const ConfirmUploadSchema = v.object({
  id: UuidSchema,
  // Read in the browser from the <video> element; only used for display
  video: v.optional(
    v.object({ width: Int(1, 8192), height: Int(1, 8192), durationSec: Int(0, 7200) }),
  ),
});

export const AttachmentsSchema = v.pipe(
  v.array(
    v.object({
      id: UuidSchema,
      altText: v.pipe(v.string(), v.trim(), v.maxLength(300)),
    }),
  ),
  v.maxLength(MAX_ATTACHMENTS, `You can attach up to ${MAX_ATTACHMENTS} files.`),
  v.check((list) => new Set(list.map((a) => a.id)).size === list.length, 'Duplicate attachment'),
);
export type AttachmentInput = v.InferOutput<typeof AttachmentsSchema>;
