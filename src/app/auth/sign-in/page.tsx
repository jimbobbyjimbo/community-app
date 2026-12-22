import Link from 'next/link';

import { AuthFrame } from '@/components/auth/auth-frame';
import { SignInForm } from '@/components/auth/sign-in';

export default function SignInPage() {
  return (
    <AuthFrame>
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
