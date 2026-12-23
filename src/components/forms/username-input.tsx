'use client';

import { Field as BaseField } from '@base-ui/react';
import { Input } from '@base-ui/react/input';
import type { FieldElementProps } from '@formisch/react';
import cx from 'classix';
import { useEffect, useState } from 'react';

import { CircleCheck, CircleExclamation, Spinner } from '@/components/icons';
import { USERNAME_REGEX } from '@/utils/regex';

interface TextInputProps extends FieldElementProps {
  type: 'text' | 'email' | 'tel' | 'password' | 'url' | 'date';
  label?: string;
  showLabel?: boolean;
  placeholder?: string;
  input: string | undefined;
  errors: [string, ...string[]] | null;
  required?: boolean;
  count?: number;
  maxCount?: number;
}

type UsernameStatus = 'loading' | 'success' | 'error' | 'nochange';

type AvailabilityCheck = { value: string; taken: boolean | null };

function Loading() {
  return (
    <div className="flex h-8.5 w-10 items-center justify-center rounded-r-md bg-indigo-200">
      <div className="size-6.5 animate-spin text-indigo-800">
        <Spinner className="size-6.5" ariaHidden />
      </div>
    </div>
  );
}

function Success() {
  return (
    <div className="flex h-8.5 w-10 items-center justify-center rounded-r-md bg-green-200">
      <div className="size-6.5 text-green-800">
        <CircleCheck className="size-6.5" ariaHidden />
      </div>
    </div>
  );
}

function Error() {
  return (
    <div className="flex h-8.5 w-10 items-center justify-center rounded-r-md bg-red-200">
      <div className="size-6.5 text-red-800">
        <CircleExclamation className="size-6.5" ariaHidden />
      </div>
    </div>
  );
}

function NoChange() {
  return (
    <div className="flex h-8.5 w-10 items-center justify-center rounded-r-md bg-transparent" />
  );
}

function StatusIcon({ status }: { status: UsernameStatus }) {
  switch (status) {
    case 'loading':
      return (
        <>
          <span className="sr-only">Checking username</span>
          <Loading />
        </>
      );
    case 'success':
      return (
        <>
          <span className="sr-only">Username is available</span>
          <Success />
        </>
      );
    case 'error':
      return (
        <>
          <span className="sr-only">Username is not available</span>
          <Error />
        </>
      );
    default:
      return (
        <>
          <span className="sr-only">Current username</span>
          <NoChange />
        </>
      );
  }
}

export function UsernameInput({
  type,
  label,
  showLabel,
  placeholder,
  input,
  errors,
  required,
  count,
  maxCount,
  ...fieldProps
}: TextInputProps) {
  // Capture the username the user started with (lazy initial state, read once).
  const [original] = useState(() => (input ?? '').trim());
  const [check, setCheck] = useState<AvailabilityCheck | null>(null);

  const value = (input ?? '').trim();
  const isUnchanged = value === original || value.length < 3;
  const isWellFormed = USERNAME_REGEX.test(value);
  const shouldCheck = !isUnchanged && isWellFormed;

  useEffect(() => {
    if (!shouldCheck) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/v1/username?u=${encodeURIComponent(value)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new globalThis.Error(`Username check failed: ${res.status}`);
        const data: { taken: boolean } = await res.json();
        setCheck({ value, taken: data.taken });
      } catch (err) {
        if (controller.signal.aborted) return; // superseded by a newer keystroke
        console.error(err);
        setCheck({ value, taken: null });
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, shouldCheck]);

  // Derive what to show from the current value + the last check result.
  let status: UsernameStatus;
  if (isUnchanged) status = 'nochange';
  else if (!isWellFormed) status = 'error';
  else if (check?.value !== value) status = 'loading'; // debouncing or in flight
  else if (check.taken === null) status = 'nochange'; // check failed; let the server decide
  else status = check.taken ? 'error' : 'success';

  const isTaken = check?.value === value && check.taken === true;
  const shownErrors: [string, ...string[]] | null =
    errors ?? (isTaken ? ['That username is already taken'] : null);

  const showCount = count || maxCount;
  const maxReached = count && maxCount ? count >= maxCount : false;

  return (
    <BaseField.Root invalid={shownErrors !== null}>
      <div className="flex items-center justify-between">
        <BaseField.Label
          className={cx(showLabel ? 'block text-sm/6 font-medium text-white' : 'sr-only')}
        >
          {label}
          {required && (
            <span className="ml-1 text-red-400" aria-hidden>
              *
            </span>
          )}
        </BaseField.Label>
        {showCount && (
          <span className={cx('text-sm/6', maxReached ? 'text-red-400' : 'text-white/60')}>
            {count}/{maxCount}
          </span>
        )}
      </div>
      <div className="mt-2">
        <div
          className={cx(
            'flex items-center rounded-md pl-3 text-base outline-1 -outline-offset-1 focus-within:outline-2 focus-within:-outline-offset-2',
            shownErrors
              ? 'outline-red-300 focus-within:outline-red-400'
              : 'outline-zinc-200 focus-within:outline-indigo-400',
          )}
        >
          <div className="shrink-0 text-base text-white/50 select-none sm:text-sm/6">@</div>
          <Input
            {...fieldProps}
            type={type}
            placeholder={placeholder}
            required={required}
            value={input ?? ''}
            aria-describedby="username-status"
            className={cx(
              'block min-w-0 grow py-1.5 pr-3 pl-1 text-base focus:outline-none sm:text-sm/6',
              shownErrors
                ? 'text-red-400 placeholder:text-red-300'
                : 'text-white placeholder:text-white/40',
            )}
          />
          <div id="username-status" className="shrink-0 select-none" aria-live="polite">
            <StatusIcon status={status} />
          </div>
        </div>
      </div>
      <BaseField.Error
        match={shownErrors !== null}
        className="text-sm/6 font-semibold text-red-400"
      >
        {shownErrors?.[0]}
      </BaseField.Error>
    </BaseField.Root>
  );
}
