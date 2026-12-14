import { createNeonAuth } from '@neon/auth/next/server';
import { createClient } from '@neon/neon-js';

export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: {
    secret: process.env.NEON_AUTH_COOKIE_SECRET!,
  },
  logLevel: process.env.NODE_ENV === 'production' ? 'silent' : 'debug',
});

export const client = createClient({
  auth: {
    url: process.env.NEON_AUTH_BASE_URL!,
  },
  dataApi: {
    url: process.env.DATABASE_URL!,
  },
});
