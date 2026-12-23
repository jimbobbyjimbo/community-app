'use client';

import { Field } from '@base-ui/react/field';
import { Input } from '@base-ui/react/input';
import type { FieldElementProps } from '@formisch/react';
import cx from 'classix';
import { useMemo } from 'react';

interface TextInputProps extends FieldElementProps {
  type: 'text' | 'email' | 'tel' | 'password' | 'url' | 'date';
  input: string | number | undefined;
  label?: string;
  showLabel?: boolean;
  placeholder?: string;
  autoComplete?: string;
  errors: [string, ...string[]] | null;
  required?: boolean;
  disabled?: boolean;
  count?: number;
  maxCount?: number;
}

export function TextInput({
  type,
  input,
  label,
  showLabel,
  errors,
  disabled,
  count,
  maxCount,
  ...props
}: TextInputProps) {
  const { name, required } = props;

  const value = useMemo(() => (input && typeof input === 'string' ? input : ''), [input]);

  const showCount = count || maxCount;
  const maxReached = count && maxCount ? count >= maxCount : false;

  return (
    <Field.Root invalid={errors !== null} className="relative space-y-2">
      <div className="flex items-center justify-between">
        <Field.Label
          className={cx(showLabel ? 'block text-sm/6 font-medium text-white' : 'sr-only')}
        >
          {label}
          {required && (
            <span className="ml-1 text-red-400" aria-hidden>
              *
            </span>
          )}
        </Field.Label>
        {showCount && (
          <span className={cx('text-sm/6', maxReached ? 'text-red-400' : 'text-white/60')}>
            {count}/{maxCount}
          </span>
        )}
      </div>
      <Input
        {...props}
        id={name}
        type={type}
        required={required}
        disabled={disabled}
        value={value ?? ''}
        className="block w-full rounded-md px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/60 placeholder:text-white/40 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 disabled:cursor-not-allowed disabled:text-white/60 sm:text-sm/6"
      />
      <Field.Error match={errors !== null} className="font-semibold text-red-400">
        {errors?.[0]}
      </Field.Error>
    </Field.Root>
  );
}
