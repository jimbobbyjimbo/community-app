import { Suspense } from 'react';

import { CreateProfileFrame } from '@/components/feed/account/create-profile-frame';
import { MainStatic } from '@/components/feed/main/main-static';

export default async function CreateProfilePage() {
  return (
    <MainStatic>
      <Suspense fallback={<p>Loading...</p>}>
        <CreateProfileFrame />
      </Suspense>
    </MainStatic>
  );
}
