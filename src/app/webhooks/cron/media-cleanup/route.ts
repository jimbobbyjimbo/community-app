import { timingSafeEqual } from 'node:crypto';

import { NextResponse, type NextRequest } from 'next/server';

import { cleanUpMedia } from '@/data/storage/cleanup';

function authorised(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 32) return false; // never run with a missing or weak secret
  const given = Buffer.from(req.headers.get('authorization')?.replace(/^Bearer /, '') ?? '');
  const expected = Buffer.from(secret);
  return given.length === expected.length && timingSafeEqual(given, expected); // a constant-time compare
}

export async function POST(req: NextRequest) {
  if (!authorised(req)) return new NextResponse(null, { status: 401 });

  const summary = await cleanUpMedia();
  console.info('[media] clean-up', summary);
  return NextResponse.json(summary);
}
