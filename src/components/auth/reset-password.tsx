'use client';

import { Field, Form, useForm, type SubmitHandler } from '@formisch/react';

import { resetPassword } from '@/actions/public/auth';
import { TextInput } from '@/components/forms';
import { ResetPasswordSchema } from '@/lib/definitions/auth';
import { useToastActions } from '@/lib/hooks/toast-hook';

export function ResetForm({ token }: { token: string }) {
  const toastRef = useToastActions();
  const resetForm = useForm({ schema: ResetPasswordSchema });

  const handleReset: SubmitHandler<typeof ResetPasswordSchema> = async (values) => {
    const res = await resetPassword(values, token);

    if (res?.error) {
      toastRef.current.add({
        type: 'error',
        title: 'Failed to reset password',
        description: res.error || 'Failed to update the password. Try again.',
      });
    }
  };

  return (
    <Form of={resetForm} onSubmit={handleReset} className="flex w-full flex-col gap-4">
      <Field of={resetForm} path={['password']}>
        {(field) => (
          <TextInput
            {...field.props}
            input={field.input}
            type="password"
            label="New Password"
            placeholder="******"
            errors={field.errors}
          />
        )}
      </Field>
      <button
        type="submit"
        disabled={resetForm.isSubmitting}
        className="cursor-pointer rounded-md bg-yellow-400 px-4 py-2 font-semibold text-black transition-colors duration-300 ease-out hover:bg-yellow-500"
      >
        {resetForm.isSubmitting ? 'Please wait...' : 'Update password'}
      </button>
    </Form>
  );
}
