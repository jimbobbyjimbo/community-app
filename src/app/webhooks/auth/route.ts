import { type NextRequest, NextResponse } from 'next/server';

import { hasActiveInvite } from '@/data/auth/invites';
import { verifyWebhook } from '@/lib/auth/webhooks';
import { resend } from '@/lib/clients/resend';
import type { NeonAuthWebhook } from '@/lib/types';

const FROM = process.env.AUTH_EMAIL;
if (!FROM) throw new Error('AUTH_EMAIL is not set');

const SUBJECTS = {
  'email-verification': 'Confirm your account',
  'forget-password': 'Reset your password',
  'sign-in': 'Sign in to your account',
} as const;

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  let event: NeonAuthWebhook;

  try {
    event = await verifyWebhook(rawBody, req.headers);
  } catch (err) {
    console.error('Webhook rejected:', err);
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const toEmail = event.user.email;

  if (!toEmail) {
    console.error('No user email found');
    return NextResponse.json({ success: false }, { status: 400 });
  }

  if (event.event_type === 'user.before_create') {
    const allowed = await hasActiveInvite(toEmail);
    return NextResponse.json(
      allowed
        ? { allowed: true }
        : { allowed: false, error_message: 'You need an invitation to join.' },
    );
  }

  if (event.event_type === 'send.magic_link') {
    const { link_type, link_url } = event.event_data;
    const { error } = await resend.emails.send({
      from: FROM,
      to: [toEmail],
      subject: SUBJECTS[link_type],
      template: {
        id: link_type,
        variables: { LINK_URL: link_url },
      },
    });
    if (error) {
      console.error('Resend error:', error);
      return NextResponse.json({ success: false }, { status: 502 });
    }
  }

  return NextResponse.json({ success: true });
}
