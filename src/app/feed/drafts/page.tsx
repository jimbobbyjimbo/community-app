import { Suspense } from 'react';

import DraftsFrame from '@/components/drafts/drafts-frame';
import { MainStatic } from '@/components/feed/main/main-static';

export default function DraftsPage() {
  return (
    <MainStatic>
      <Suspense>
        <DraftsFrame />
      </Suspense>
    </MainStatic>
  );
}
