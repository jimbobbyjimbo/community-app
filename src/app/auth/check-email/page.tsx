import { Suspense } from 'react';

import { AuthFrame } from '@/components/auth/auth-frame';
import { CheckEmail } from '@/components/auth/check-email';

export default async function CheckEmailPage(props: PageProps<'/auth/check-email'>) {
  return (
    <AuthFrame>
      <Suspense>
        <CheckEmail props={props} />
      </Suspense>
    </AuthFrame>
  );
}
