const BASE = process.env.NEXT_PUBLIC_ASSET_BASE_URL?.replace(/\/$/, '');

export function assetUrl(key: string | null | undefined) {
  if (!key) return null;
  if (!BASE) {
    console.error('Missing NEXT_PUBLIC_ASSET_BASE_URL');
    return null;
  }
  return `${BASE}/${key}`;
}
