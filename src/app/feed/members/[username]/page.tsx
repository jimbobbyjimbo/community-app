import { Suspense } from 'react';

import { MainStatic } from '@/components/feed/main/main-static';
import { MemberFrame } from '@/components/feed/users/member-frame';

export default function MemberPage(props: PageProps<'/feed/members/[username]'>) {
  return (
    <MainStatic>
      <Suspense fallback={<p>Loading...</p>}>
        <MemberFrame props={props} />
      </Suspense>
    </MainStatic>
  );
}
