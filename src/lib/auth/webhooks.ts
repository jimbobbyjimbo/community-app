import { createPublicKey, verify } from 'node:crypto';

import 'server-only';

import type { NeonAuthWebhook } from '@/lib/types';

// JsonWebKey is a global type, so it needs no import
type Jwks = { keys: (JsonWebKey & { kid?: string })[] };

const MAX_AGE_MS = 5 * 60 * 1000;

export async function verifyWebhook(rawBody: string, headers: Headers): Promise<NeonAuthWebhook> {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  if (!baseUrl) throw new Error('NEON_AUTH_BASE_URL is not set');

  const signature = headers.get('neon-better-auth-signature');
  const kid = headers.get('neon-better-auth-signature-kid');
  const timestamp = headers.get('neon-better-auth-timestamp');
  if (!signature || !kid || !timestamp) throw new Error('Missing Neon-Better-Auth-* headers');

  // Written this way round so that NaN is rejected too
  const ageMs = Math.abs(Date.now() - Number(timestamp));
  if (!(ageMs <= MAX_AGE_MS)) throw new Error('Webhook timestamp outside the allowed window');

  // Detached JWS: header..signature
  const [headerB64, payload, signatureB64] = signature.split('.');
  if (!headerB64 || payload !== '' || !signatureB64)
    throw new Error('Expected detached JWS format');

  const res = await fetch(`${baseUrl}/.well-known/jwks.json`);
  if (!res.ok) throw new Error(`Failed to fetch JWKS: ${res.status}`);
  const { keys } = (await res.json()) as Jwks;
  const jwk = keys.find((k) => k.kid === kid);
  if (!jwk) throw new Error(`Key ${kid} not found in JWKS`);
  const publicKey = createPublicKey({ key: jwk, format: 'jwk' });

  const payloadB64 = Buffer.from(rawBody, 'utf8').toString('base64url');
  const signedB64 = Buffer.from(`${timestamp}.${payloadB64}`, 'utf8').toString('base64url');

  const isValid = verify(
    null,
    Buffer.from(`${headerB64}.${signedB64}`),
    publicKey,
    Buffer.from(signatureB64, 'base64url'),
  );
  if (!isValid) throw new Error('Invalid webhook signature');

  return JSON.parse(rawBody) as NeonAuthWebhook;
}
