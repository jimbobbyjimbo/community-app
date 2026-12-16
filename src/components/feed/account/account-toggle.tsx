'use client';

import cx from 'classix';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

export const ACCOUNT_OPTS = [
  { name: 'My Profile', value: 'profile' },
  { name: 'Preferences', value: 'preferences' },
  { name: 'Security', value: 'security' },
];

export function AccountToggle() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get('opt');

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(name, value);

      return params.toString();
    },
    [searchParams],
  );

  return (
    <fieldset
      aria-label="Account options"
      className="grid w-75 grid-cols-3 gap-0.5 rounded-md border border-white/60 p-0.5 md:w-100"
    >
      <legend className="sr-only">Choose your account option</legend>
      {ACCOUNT_OPTS.map((opt) => (
        <button
          key={opt.value}
          disabled={opt.value === search}
          onClick={() => router.push(pathname + '?' + createQueryString('opt', opt.value))}
          className={cx(
            'flex items-center justify-center py-1 transition-colors duration-200 ease-out',
            opt.value === search ? 'bg-white/15' : 'bg-transparent hover:bg-white/15',
          )}
        >
          {opt.name}
        </button>
      ))}
    </fieldset>
  );
}
