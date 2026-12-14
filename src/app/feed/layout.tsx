import { notFound } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';

import {
  DesktopSidebar,
  DesktopSidebarLoading,
  MobileProfile,
  MobileProfileLoading,
  MobileSidebar,
} from '@/components/feed/sidebar';
import { Theme } from '@/components/feed/theme';
import { getUserPrefs, getUserProfile } from '@/data/user-profile';
import { UserProvider } from '@/lib/providers/user-provider';

export const dynamic = 'force-dynamic';

export default async function FeedLayout({ children }: { children: ReactNode }) {
  const user = await getUserProfile();

  if (!user) return notFound();

  const initialPrefs = await getUserPrefs();

  return (
    <UserProvider initialPrefs={initialPrefs}>
      <Theme colour={initialPrefs.colourScheme}>
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex h-full flex-col lg:flex-row">
            <MobileSidebar />
            <Suspense fallback={<MobileProfileLoading />}>
              <MobileProfile avatarSrc={user.avatarSrc} />
            </Suspense>
            <Suspense fallback={<DesktopSidebarLoading />}>
              <DesktopSidebar user={user} />
            </Suspense>
            {children}
          </div>
          <div>Replace with footer</div>
        </div>
      </Theme>
    </UserProvider>
  );
}
