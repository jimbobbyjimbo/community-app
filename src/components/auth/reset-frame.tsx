import Link from 'next/link';

import { ResetForm } from './reset-password';

export async function ResetFrame({ props }: { props: PageProps<'/auth/reset-password'> }) {
  const { token, error } = await props.searchParams;

  if (error || typeof token !== 'string') {
    return (
      <p>
        This link is invalid or has expired.{' '}
        <Link
          href="/auth/forgot-password"
          className="font-medium text-yellow-300 hover:text-yellow-400"
        >
          Request a new one
        </Link>
        .
      </p>
    );
  }

  return <ResetForm token={token} />;
}
