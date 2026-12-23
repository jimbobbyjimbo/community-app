import Link from 'next/link';
import { Suspense } from 'react';

import { AuthFrame } from '@/components/auth/auth-frame';
import { SignInForm } from '@/components/auth/sign-in';
import { SignInNotice } from '@/components/auth/sign-in-notice';

export default function SignInPage(props: PageProps<'/auth/sign-in'>) {
  return (
    <AuthFrame>
      <Suspense>
        <SignInNotice props={props} />
      </Suspense>
      <SignInForm />
      <p className="text-sm">
        Not a member?{' '}
        <Link href="/" className="font-medium text-yellow-300 hover:text-yellow-400">
          Join
        </Link>{' '}
        the waitlist.
      </p>
    </AuthFrame>
  );
}
