import { S3Client } from '@aws-sdk/client-s3';
import 'server-only';

export const s3 = new S3Client({
  endpoint: process.env.NEON_ENDPOINT_URL_S3,
  region: process.env.NEON_REGION,
  forcePathStyle: true, // Neon only supports path-style URLs
  credentials: {
    accessKeyId: process.env.NEON_ACCESS_KEY_ID!,
    secretAccessKey: process.env.NEON_SECRET_ACCESS_KEY!,
  },
});

export const MEDIA_BUCKET = process.env.NEON_MEDIA_BUCKET!;
export const PUBLIC_BUCKET = process.env.NEON_PUBLIC_BUCKET!;
