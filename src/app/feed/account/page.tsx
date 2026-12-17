export const instant = false;

import { Suspense } from 'react';

import { ProfileFrame } from '@/components/feed/account/profile-frame';
import { MainStatic } from '@/components/feed/main/main-static';

export default async function AccountPage(props: PageProps<'/feed/account'>) {
  const { opt } = await props.searchParams;
  const option = opt ? opt.toString() : 'profile';

  return (
    <MainStatic>
      <Suspense fallback={<p>Loading...</p>}>
        <ProfileFrame option={option} />
      </Suspense>
    </MainStatic>
  );
}
