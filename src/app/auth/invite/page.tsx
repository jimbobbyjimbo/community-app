import { Suspense } from 'react';

import { AuthFrame } from '@/components/auth/auth-frame';
import { InviteFrame } from '@/components/invitation/invite-frame';

export default async function InvitePage(props: PageProps<'/auth/invite'>) {
  return (
    <AuthFrame>
      <Suspense fallback={<p>Loading...</p>}>
        <InviteFrame props={props} />
      </Suspense>
    </AuthFrame>
  );
}
