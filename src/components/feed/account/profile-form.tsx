'use client';

import type { SubmitHandler } from '@formisch/react';
import { Field, Form, setErrors, useForm } from '@formisch/react';
import cx from 'classix';
import Image from 'next/image';
import { startTransition, useActionState, useEffect, useRef, useState } from 'react';

import { newProfile, updateProfile } from '@/actions/auth/user-profile';
import { TextArea, TextInput, UsernameInput } from '@/components/forms';
import type { ExtUserProfile } from '@/data/user-profile';
import type { ProfileActionState } from '@/lib/definitions/profile';
import { ProfileSchema } from '@/lib/definitions/profile';
import { IMAGE_MIME_TYPES } from '@/utils/files';
import { BIO_MAX, REGION_MAX, USERNAME_MAX } from '@/utils/profile';

type Props = {
  submitAction: typeof newProfile | typeof updateProfile;
  user?: ExtUserProfile;
  tab: string;
};

const PROFILE_FIELDS = ['avatar', 'username', 'bio', 'region'] as const;

export function ProfileForm({ submitAction: serverAction, user, tab }: Props) {
  const [state, submitProfile, isPending] = useActionState<
    ProfileActionState,
    Parameters<typeof serverAction>[1]
  >(serverAction, null);

  const profileForm = useForm({
    schema: ProfileSchema,
    initialInput: {
      username: user?.username ?? undefined,
      bio: user?.bio ?? undefined,
      region: user?.region ?? undefined,
    },
  });

  const handleSubmit: SubmitHandler<typeof ProfileSchema> = (values) => {
    startTransition(() => submitProfile(values));
  };

  useEffect(() => {
    if (!state?.errors) return;
    for (const path of PROFILE_FIELDS) {
      const errors = state.errors[path];
      if (errors) setErrors(profileForm, { path: [path], errors });
    }
  }, [state, profileForm]);

  const avatarRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleAvatarPreview(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.currentTarget.files?.[0];
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  const formError = profileForm.errors?.[0]; // e.g. an error thrown inside the action

  return (
    <Form
      of={profileForm}
      onSubmit={handleSubmit}
      aria-labelledby="form-title"
      aria-describedby="form-description"
    >
      <div className="space-y-6 lg:space-y-8">
        <div className="space-y-2">
          <h2 id="form-title" className="text-2xl font-semibold lg:text-3xl">
            {user && user.username ? 'Edit your profile' : 'Create your profile'}
          </h2>
          <p id="form-description" className="text-base text-zinc-200 sm:text-sm">
            {user && user.username
              ? 'Change your details using this form. Some changes may take a little while to show up in your feed.'
              : 'Create a profile for use in this community. Let people know a bit more about who you are, and what you do!'}
          </p>
        </div>

        <Field of={profileForm} path={['avatar']}>
          {(field) => (
            <div>
              <label htmlFor="avatar" className="sr-only">
                Profile Picture
              </label>

              <div className="flex items-center gap-6 lg:gap-8">
                <Image
                  src={preview ?? user?.avatarSrc ?? '/default-avatar.png'}
                  alt="Your current avatar"
                  width={144}
                  height={144}
                  loading="eager"
                  className="size-24 rounded-full object-cover outline-2 outline-offset-2 outline-white/60"
                />
                <div>
                  <button
                    type="button"
                    onClick={() => avatarRef.current?.click()}
                    className="cursor-pointer rounded-md px-3 py-2 font-semibold shadow-sm inset-ring-1 inset-ring-white/60 transition-colors duration-200 ease-out hover:bg-black/30"
                  >
                    Change avatar
                  </button>
                  <p className="mt-2 text-xs/5 text-zinc-300">JPG, PNG, WEBP or AVIF. 3MB max.</p>
                </div>
              </div>

              <input
                {...field.props}
                id="avatar"
                type="file"
                accept={IMAGE_MIME_TYPES.join(',')}
                // Keep Formisch's ref AND ours (for the "Change avatar" button).
                ref={(el) => {
                  field.props.ref(el);
                  avatarRef.current = el;
                }}
                // Keep Formisch's onChange (stores the File) AND ours (preview).
                onChange={(e) => {
                  field.props.onChange(e);
                  handleAvatarPreview(e);
                }}
                className="hidden"
              />

              {field.errors && (
                <p
                  role="alert"
                  className="mt-1 text-sm/6 font-medium text-red-600 dark:text-red-400"
                >
                  {field.errors[0]}
                </p>
              )}
            </div>
          )}
        </Field>

        <Field of={profileForm} path={['username']}>
          {(field) => (
            <UsernameInput
              {...field.props}
              input={field.input}
              label={`Username (max ${USERNAME_MAX} characters)`}
              type="text"
              showLabel
              required
              errors={field.errors}
              count={field.input?.length}
              maxCount={USERNAME_MAX}
            />
          )}
        </Field>

        <Field of={profileForm} path={['bio']}>
          {(field) => (
            <TextArea
              {...field.props}
              input={field.input}
              label={`Biography (max ${BIO_MAX} characters)`}
              showlabel="true"
              errors={field.errors}
              count={field.input?.length}
              maxCount={BIO_MAX}
            />
          )}
        </Field>

        <Field of={profileForm} path={['region']}>
          {(field) => (
            <TextInput
              {...field.props}
              input={field.input}
              label={`Region (max ${REGION_MAX} characters)`}
              showLabel
              type="text"
              errors={field.errors}
              count={field.input?.length}
              maxCount={REGION_MAX}
            />
          )}
        </Field>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={isPending}
            className={cx(
              'w-30 cursor-pointer rounded-md px-3 py-2 text-base/6 font-semibold text-black transition-colors duration-200 ease-in-out disabled:cursor-not-allowed',
              tab,
            )}
          >
            {isPending ? 'Saving...' : 'Save'}
          </button>

          <p
            className={
              state?.ok ? 'text-sm font-medium text-green-400' : 'text-sm font-medium text-red-400'
            }
          >
            {!isPending && (formError ?? state?.message)}
          </p>
        </div>
      </div>
    </Form>
  );
}
