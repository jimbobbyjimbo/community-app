export function assetUrl(key: string | null) {
  if (!key) return null;
  const S3_ENDPOINT = process.env.NEXT_PUBLIC_ASSET_BASE_URL!;

  if (!S3_ENDPOINT) {
    console.log('Missing NEXT_PUBLIC_ASSET_BASE_URL');
    return null;
  }

  const url = S3_ENDPOINT + '/assets/' + key;
  return url;
}
