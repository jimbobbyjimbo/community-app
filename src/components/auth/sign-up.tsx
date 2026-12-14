'use client';

import { Field, Form, useForm, type SubmitHandler } from '@formisch/react';
import { redirect } from 'next/navigation';

import { signup } from '@/actions/public/auth';
import { TextInput } from '@/components/forms';
import { SignUpSchema } from '@/lib/definitions/auth';
import { useToastActions } from '@/lib/hooks/toast-hook';

export function SignUpForm() {
  const toastRef = useToastActions();
  const signUpForm = useForm({ schema: SignUpSchema });

  const handleSignUp: SubmitHandler<typeof SignUpSchema> = async (values) => {
    const signUpRes = await signup(values);

    if (signUpRes.error) {
      toastRef.current.add({
        type: 'error',
        title: 'Failed to sign in',
        description: signUpRes.error || 'Failed to sign in. Try again.',
      });
    }
    redirect('/feed');
  };

  return (
    <Form of={signUpForm} onSubmit={handleSignUp} className="flex flex-col gap-4">
      <Field of={signUpForm} path={['name']}>
        {(field) => (
          <TextInput
            {...field.props}
            input={field.input}
            type="text"
            label="Your Name"
            placeholder="Your Name"
            errors={field.errors}
          />
        )}
      </Field>
      <Field of={signUpForm} path={['email']}>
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
      <Field of={signUpForm} path={['password']}>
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
      <button
        type="submit"
        disabled={signUpForm.isSubmitting}
        className="cursor-pointer rounded-md bg-yellow-400 px-4 py-2 font-semibold text-black transition-colors duration-300 ease-out hover:bg-yellow-500"
      >
        {signUpForm.isSubmitting ? 'Signing up...' : 'Sign Up'}
      </button>
    </Form>
  );
}
