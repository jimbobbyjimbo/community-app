import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { AdminDashboard, WaitlistFrame } from '@/components/admin';
import { MainStatic } from '@/components/feed/main/main-static';
import { checkAdminRole } from '@/data/user-profile';

export default async function AdminPage() {
  const isAdmin = await checkAdminRole();

  if (!isAdmin) return notFound();

  return (
    <MainStatic>
      <Suspense fallback={<p>Insert admin loading page</p>}>
        <AdminDashboard>
          <Suspense fallback={<p>Create waitlist dummy</p>}>
            <WaitlistFrame />
          </Suspense>
        </AdminDashboard>
      </Suspense>
    </MainStatic>
  );
}
