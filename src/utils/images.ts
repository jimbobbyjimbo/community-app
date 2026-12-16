export function assetUrl(key: string | null) {
  const URL = process.env.NEON_ENDPOINT_URL_S3;

  if (!URL) {
    console.log('Missing NEON_ENDPOINT_URL_S3');
    return null;
  }

  if (!key) return null;
  return `${URL}/assets/${key}`;
}
