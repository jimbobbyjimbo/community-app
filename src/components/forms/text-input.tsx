'use client';

import { Field } from '@base-ui/react/field';
import { Input } from '@base-ui/react/input';
import type { FieldElementProps } from '@formisch/react';
import { useMemo } from 'react';

interface TextInputProps extends FieldElementProps {
  type: 'text' | 'email' | 'tel' | 'password' | 'url' | 'date';
  input: string | number | undefined;
  label?: string;
  placeholder?: string;
  autoComplete?: string;
  errors: [string, ...string[]] | null;
  required?: boolean;
  disabled?: boolean;
}

export function TextInput({ type, input, label, errors, disabled, ...props }: TextInputProps) {
  const { name, required } = props;

  const value = useMemo(() => (input && typeof input === 'string' ? input : ''), [input]);

  return (
    <Field.Root invalid={errors !== null} className="relative space-y-2">
      <Field.Label className="block text-sm/6 font-medium text-white">{label}</Field.Label>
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
