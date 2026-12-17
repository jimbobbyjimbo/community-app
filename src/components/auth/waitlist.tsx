'use client';

import { Field, Form, reset, setErrors, useForm, type SubmitHandler } from '@formisch/react';
import { startTransition, useActionState, useEffect } from 'react';

import { submitWaitlist } from '@/actions/public/waitlist';
import { SelectInput, TextInput } from '@/components/forms';
import { WaitlistSchema } from '@/lib/definitions/auth';
import { useToastActions } from '@/lib/hooks/toast-hook';

export const memberTypes = [
  {
    value: 'citizen',
    label: 'Citizen scientist',
    description: 'who is already involved in the scheme',
  },
  {
    value: 'expert',
    label: 'Expert',
    description: 'who wants to support our volunteers with their knowledge',
  },
];

const FORM_FIELDS = ['email', 'type'] as const;

export function Waitlist() {
  const [state, sendWaitlist, isPending] = useActionState(submitWaitlist, null);
  const waitlistForm = useForm({
    schema: WaitlistSchema,
  });
  const toast = useToastActions();

  const handleSubmit: SubmitHandler<typeof WaitlistSchema> = (values) => {
    startTransition(() => sendWaitlist(values));
  };

  useEffect(() => {
    if (state?.ok) {
      toast.current.add({
        type: 'success',
        description: state.message,
      });
      reset(waitlistForm);
      return;
    }
    if (!state?.ok && state?.errors) {
      for (const path of FORM_FIELDS) {
        const errors = state.errors[path];
        if (errors) setErrors(waitlistForm, { path: [path], errors });
      }
    }
    if (!state?.ok && state?.message) {
      toast.current.add({
        type: 'error',
        description: state.message,
      });
    }
  }, [state, waitlistForm, toast]);

  return (
    <Form of={waitlistForm} onSubmit={handleSubmit} className="flex flex-col gap-2 md:gap-4">
      <Field of={waitlistForm} path={['email']}>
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
      <Field of={waitlistForm} path={['type']}>
        {(field) => (
          <SelectInput
            {...field.props}
            input={field.input}
            errors={field.errors}
            items={memberTypes}
            onValueChange={field.onChange}
            placeholder="Select a membership type"
          />
        )}
      </Field>
      <button
        type="submit"
        disabled={waitlistForm.isSubmitting || isPending}
        className="cursor-pointer rounded-md bg-yellow-400 px-4 py-2 font-semibold text-black transition-colors duration-300 ease-out hover:bg-yellow-500"
      >
        {waitlistForm.isSubmitting || isPending ? 'Submitting...' : 'Join Waitlist'}
      </button>
    </Form>
  );
}
