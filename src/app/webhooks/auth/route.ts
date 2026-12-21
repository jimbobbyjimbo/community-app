import { type NextRequest, NextResponse } from 'next/server';

import { resend } from '@/lib/clients/resend';
import type { NeonAuthWebhook } from '@/lib/types';

const FROM = process.env.AUTH_EMAIL;
if (!FROM) throw new Error('AUTH_EMAIL is not set');

export async function POST(req: NextRequest) {
  let body: NeonAuthWebhook;
  try {
    body = (await req.json()) as NeonAuthWebhook;
  } catch {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  const { user, event_data } = body;

  if (!user?.email) {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  const { error } = await resend.emails.send({
    from: FROM,
    to: [user.email],
    subject: 'Confirm your account',
    template: {
      id: 'email-confirmation',
      variables: { LINK_URL: event_data.link_url },
    },
  });

  if (error) {
    console.error('Resend error:', error);
    return NextResponse.json({ success: false }, { status: 502 });
  }

  return NextResponse.json({ success: true });
}
