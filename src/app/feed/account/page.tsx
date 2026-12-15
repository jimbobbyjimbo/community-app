import { Suspense } from 'react';

import { ProfileFrame } from '@/components/feed/account/profile-frame';

export default async function AccountPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <ProfileFrame />
    </Suspense>
  );
}
