import type { Author } from '@/lib/types';
import 'server-only';

export function avatarUrl(key: string | null) {
  const URL = process.env.NEON_ENDPOINT_URL_S3;

  if (!URL) {
    console.log('Missing NEON_ENDPOINT_URL_S3');
    return null;
  }

  if (!key) return null;
  return `${URL}/assets/${key}`;
}

export function avatar(author: Author) {
  if (author.avatarSmallKey) return avatarUrl(author.avatarSmallKey);
  if (author.avatarKey) return avatarUrl(author.avatarKey);
  return '/default-avatar.png';
}

export const authorColumns = {
  userId: true,
  username: true,
  avatarKey: true,
  avatarSmallKey: true,
  role: true,
  expertTitle: true,
} as const;
