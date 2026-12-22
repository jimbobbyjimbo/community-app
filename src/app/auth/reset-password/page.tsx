import { Suspense } from 'react';

import { AuthFrame } from '@/components/auth/auth-frame';
import { ResetFrame } from '@/components/auth/reset-frame';

export default async function ResetPasswordPage(props: PageProps<'/auth/reset-password'>) {
  return (
    <AuthFrame>
      <Suspense>
        <ResetFrame props={props} />
      </Suspense>
    </AuthFrame>
  );
}
