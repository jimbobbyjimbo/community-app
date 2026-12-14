import { Files } from 'files-sdk';
import { neon } from 'files-sdk/neon';

const ENDPOINT = process.env.NEON_ENDPOINT_URL_S3!;
const REGION = process.env.NEON_REGION!;
const KEY_ID = process.env.NEON_ACCESS_KEY_ID!;
const ACCESS_KEY = process.env.NEON_SECRET_ACCESS_KEY!;

if (!ENDPOINT || !REGION || !KEY_ID || !ACCESS_KEY) {
  console.error('One or more Environment Variables are missing!');
}

export const mediaFiles = new Files({
  adapter: neon({
    bucket: 'uploads',
    endpoint: ENDPOINT,
    region: REGION,
    accessKeyId: KEY_ID,
    secretAccessKey: ACCESS_KEY,
  }),
});
export const publicFiles = new Files({
  adapter: neon({
    bucket: 'assets',
    endpoint: ENDPOINT,
    region: REGION,
    accessKeyId: KEY_ID,
    secretAccessKey: ACCESS_KEY,
  }),
});
