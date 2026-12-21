import { sealData, unsealData } from 'iron-session';
import { cookies } from 'next/headers';
import 'server-only';

export type SessionData = {
  userId?: string;
  email?: string;
  verifiedEmail?: boolean;
};

const COOKIE_NAME = 'app_session';
const MAX_AGE = 60 * 60 * 24 * 14; // 14 days
const password = process.env.SESSION_TOKEN!;

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: MAX_AGE,
};

export async function getSession(): Promise<SessionData> {
  const cookie = (await cookies()).get(COOKIE_NAME)?.value;
  if (!cookie) {
    return {};
  }
  try {
    return await unsealData<SessionData>(cookie, { password, ttl: MAX_AGE });
  } catch {
    return {};
  }
}

export async function saveSession(data: SessionData) {
  const sealed = await sealData(data, { password, ttl: MAX_AGE });
  (await cookies()).set(COOKIE_NAME, sealed, cookieOptions);
}

export async function destroySession() {
  (await cookies()).delete(COOKIE_NAME);
}
