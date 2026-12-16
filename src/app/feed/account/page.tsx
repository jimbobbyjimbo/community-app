export const instant = false;

import { Suspense } from 'react';

import { ProfileFrame } from '@/components/feed/account/profile-frame';

export default async function AccountPage(props: PageProps<'/feed/account'>) {
  const { opt } = await props.searchParams;
  const option = opt ? opt.toString() : 'profile';

  return (
    <Suspense fallback={<p>Loading...</p>}>
      <ProfileFrame option={option} />
    </Suspense>
  );
}
