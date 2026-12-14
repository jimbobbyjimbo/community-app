'use client';

import { Field } from '@base-ui/react/field';
import { OTPField } from '@base-ui/react/otp-field';
import type { FieldElementProps } from '@formisch/react';
import { useId } from 'react';

interface OTPProps extends FieldElementProps {
  length: number;
  input: string | undefined;
  label?: string;
  errors: [string, ...string[]] | null;
  onValueComplete: (otp: string) => void;
  required?: boolean;
}

const OTP_LENGTH = 6;

export function OTPInput({ length, label, errors, onValueComplete, ...props }: OTPProps) {
  const { name, required } = props;

  const id = useId();
  const descriptionId = `${id}-description`;

  return (
    <Field.Root invalid={errors !== null} className="relative space-y-2">
      <Field.Label className="block text-sm/6 font-medium text-white">{label}</Field.Label>
      <OTPField.Root
        id={id}
        name={name}
        length={length}
        required={required}
        aria-describedby={descriptionId}
        className="relative space-y-2"
        onValueComplete={(value) => onValueComplete(value as string)}
      >
        {Array.from({ length: OTP_LENGTH }, (_, index) => (
          <OTPField.Input
            key={index}
            className=""
            aria-label={index === 0 ? undefined : `Character ${index + 1} of ${OTP_LENGTH}`}
          />
        ))}
      </OTPField.Root>
      <Field.Error match={errors !== null} className="font-semibold text-red-400">
        {errors?.[0]}
      </Field.Error>
    </Field.Root>
  );
}
