'use client';

import { Field, Form, reset, setErrors, useForm, type SubmitHandler } from '@formisch/react';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import { startTransition, useActionState, useEffect, useRef, useState } from 'react';

import { forgotPassword } from '@/actions/public/auth';
import { TextInput } from '@/components/forms';
import { ForgotPasswordSchema } from '@/lib/definitions/auth';
import { useToastActions } from '@/lib/hooks/toast-hook';

const FORM_FIELDS = ['email'] as const;

export function ForgotForm() {
  const turnstileRef = useRef<TurnstileInstance>(null);
  const [token, setToken] = useState<string | null>(null);
  const [state, sendForgot, isPending] = useActionState(forgotPassword, null);
  const forgotForm = useForm({ schema: ForgotPasswordSchema });
  const toast = useToastActions();

  const handleReset: SubmitHandler<typeof ForgotPasswordSchema> = async (values) => {
    if (!token) return;
    startTransition(() => sendForgot({ ...values, token }));
    setToken(null);
  };

  useEffect(() => {
    if (state) turnstileRef.current?.reset();
    if (state?.ok) {
      toast.current.add({
        type: 'success',
        description: state.message,
      });
      reset(forgotForm);
      return;
    }
    if (!state?.ok && state?.errors) {
      for (const path of FORM_FIELDS) {
        const errors = state.errors[path];
        if (errors) setErrors(forgotForm, { path: [path], errors });
      }
    }
    if (!state?.ok && state?.message) {
      toast.current.add({
        type: 'error',
        description: state.message,
      });
    }
  }, [state, forgotForm, toast]);

  return (
    <Form of={forgotForm} onSubmit={handleReset} className="flex w-full flex-col gap-4">
      <Field of={forgotForm} path={['email']}>
        {(field) => (
          <TextInput
            {...field.props}
            input={field.input}
            type="email"
            label="Email"
            placeholder="yourname@email.com"
            errors={field.errors}
          />
        )}
      </Field>
      <Turnstile
        ref={turnstileRef}
        siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
        onSuccess={setToken}
        onExpire={() => setToken(null)}
        onError={() => setToken(null)}
        options={{ theme: 'dark', size: 'flexible' }}
      />
      <button
        type="submit"
        disabled={!token || forgotForm.isSubmitting || isPending}
        className="cursor-pointer rounded-md bg-yellow-400 px-4 py-2 font-semibold text-black transition-colors duration-300 ease-out hover:bg-yellow-500"
      >
        {forgotForm.isSubmitting || isPending ? 'Please wait...' : 'Send reset link'}
      </button>
    </Form>
  );
}
