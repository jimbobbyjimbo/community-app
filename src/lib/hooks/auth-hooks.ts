'use client';

import { useSignIn, useSignUp } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

type NavigateArgs = {
  session: { currentTask?: { key: string } } | null;
  decorateUrl: (url: string) => string;
};

export function useFinalizeAuth(redirectTo = '/') {
  const router = useRouter();
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();

  const navigate = useCallback(
    async ({ session, decorateUrl }: NavigateArgs) => {
      if (session?.currentTask) {
        console.warn('Unhandled session task:', session.currentTask.key);
        return;
      }
      const url = decorateUrl(redirectTo);
      if (url.startsWith('http')) window.location.href = url;
      else router.push(url);
    },
    [router, redirectTo],
  );

  const finalizeSignIn = useCallback(async () => {
    if (signIn.status !== 'complete') return { done: false, status: signIn.status };
    const { error } = await signIn.finalize({ navigate });
    return { done: !error, error };
  }, [signIn, navigate]);

  const finalizeSignUp = useCallback(async () => {
    if (signUp.status !== 'complete') return { done: false, status: signUp.status };
    const { error } = await signUp.finalize({ navigate });
    return { done: !error, error };
  }, [signUp, navigate]);

  return { finalizeSignIn, finalizeSignUp };
}
