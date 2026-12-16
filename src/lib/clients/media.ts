import { Files } from 'files-sdk';
import { neon } from 'files-sdk/neon';

const ENDPOINT = process.env.NEON_ENDPOINT_URL_S3!;
const REGION = process.env.NEON_REGION!;
const KEY_ID = process.env.NEON_ACCESS_KEY_ID!;
const ACCESS_KEY = process.env.NEON_SECRET_ACCESS_KEY!;
const MEDIA_BUCKET = process.env.NEON_MEDIA_BUCKET!;
const PUBLIC_BUCKET = process.env.NEON_PUBLIC_BUCKET!;

if (!ENDPOINT || !REGION || !KEY_ID || !ACCESS_KEY || !MEDIA_BUCKET || !PUBLIC_BUCKET) {
  console.error('One or more Environment Variables are missing!');
}

export const mediaFiles = new Files({
  adapter: neon({
    bucket: MEDIA_BUCKET,
    endpoint: ENDPOINT,
    region: REGION,
    accessKeyId: KEY_ID,
    secretAccessKey: ACCESS_KEY,
  }),
});
export const publicFiles = new Files({
  adapter: neon({
    bucket: PUBLIC_BUCKET,
    endpoint: ENDPOINT,
    region: REGION,
    accessKeyId: KEY_ID,
    secretAccessKey: ACCESS_KEY,
  }),
});
