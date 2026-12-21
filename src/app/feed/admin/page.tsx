import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { AdminDashboard, InvitesFrame, WaitlistFrame } from '@/components/admin';
import { MainStatic } from '@/components/feed/main/main-static';
import { verifyAdmin } from '@/lib/auth/dal';

export default async function AdminPage() {
  const session = await verifyAdmin();

  if (!session) redirect('/feed');

  return (
    <MainStatic>
      <Suspense fallback={<p>Insert admin loading page</p>}>
        <AdminDashboard>
          <Suspense fallback={<p>Create waitlist dummy</p>}>
            <WaitlistFrame />
          </Suspense>
          <Suspense fallback={<p>Create invites dummy</p>}>
            <InvitesFrame />
          </Suspense>
        </AdminDashboard>
      </Suspense>
    </MainStatic>
  );
}
