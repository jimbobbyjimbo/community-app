import { Field as BaseField } from '@base-ui/react';
import { Input } from '@base-ui/react/input';
import type { FieldElementProps } from '@formisch/react';
import cx from 'classix';

interface TextAreaProps extends FieldElementProps {
  rows?: number;
  label?: string;
  showlabel?: string;
  placeholder?: string;
  input: string | undefined;
  errors: [string, ...string[]] | null;
  required?: boolean;
  count?: number;
  maxCount?: number;
}

export function TextArea({
  rows,
  label,
  showlabel,
  placeholder,
  input,
  errors,
  required,
  count,
  maxCount,
  ...fieldProps // only Formisch's name/ref/onChange/onFocus/onBlur/autoFocus reach the <input>
}: TextAreaProps) {
  const showCount = count || maxCount;
  const maxReached = count && maxCount ? count >= maxCount : false;

  return (
    <BaseField.Root invalid={errors !== null}>
      <div className="flex items-center justify-between">
        <BaseField.Label
          className={cx(
            showlabel === 'true' ? 'block text-sm/6 font-medium text-white' : 'sr-only',
          )}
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
        <Input
          {...fieldProps}
          value={input ?? ''}
          render={<textarea rows={rows ?? 4} />}
          placeholder={placeholder}
          required={required}
          className={cx(
            'block w-full rounded-md px-3 py-1.5 text-base outline-1 -outline-offset-1 focus:outline-2 focus:-outline-offset-2 sm:pr-9 sm:text-sm/6',
            errors
              ? 'text-red-900 outline-red-300 placeholder:text-red-300 focus:outline-red-500'
              : 'text-white outline-white/60 placeholder:text-white/40 focus:outline-indigo-500',
          )}
        />
      </div>
      <BaseField.Error match={errors !== null} className="semibold text-red-400">
        {errors?.[0]}
      </BaseField.Error>
    </BaseField.Root>
  );
}
