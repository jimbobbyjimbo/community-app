'use client';

import { Field, Form, useForm, type SubmitHandler } from '@formisch/react';
import Link from 'next/link';

import { signin } from '@/actions/public/auth';
import { TextInput } from '@/components/forms';
import { SignInSchema } from '@/lib/definitions/auth';
import { useToastActions } from '@/lib/hooks/toast-hook';

export function SignInForm() {
  const toastRef = useToastActions();
  const signInForm = useForm({ schema: SignInSchema });

  const handleSignIn: SubmitHandler<typeof SignInSchema> = async (values) => {
    const signInRes = await signin(values);

    if (signInRes.error) {
      toastRef.current.add({
        type: 'error',
        title: 'Failed to sign in',
        description: signInRes.error || 'Failed to sign in. Try again.',
      });
    }
  };

  return (
    <Form of={signInForm} onSubmit={handleSignIn} className="flex w-full flex-col gap-4">
      <Field of={signInForm} path={['email']}>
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
      <Field of={signInForm} path={['password']}>
        {(field) => (
          <TextInput
            {...field.props}
            input={field.input}
            type="password"
            label="Password"
            placeholder="password"
            errors={field.errors}
          />
        )}
      </Field>
      <aside className="text-sm">
        Forgot password? Reset it{' '}
        <Link
          href="/auth/forgot-password"
          className="font-semibold text-yellow-300 transition-colors duration-200 ease-out hover:text-yellow-400"
        >
          here
        </Link>
      </aside>
      <button
        type="submit"
        disabled={signInForm.isSubmitting}
        className="cursor-pointer rounded-md bg-yellow-400 px-4 py-2 font-semibold text-black transition-colors duration-300 ease-out hover:bg-yellow-500"
      >
        {signInForm.isSubmitting ? 'Signing in...' : 'Sign In'}
      </button>
    </Form>
  );
}
