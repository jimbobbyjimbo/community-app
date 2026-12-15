import { notFound } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';

import {
  DesktopFrame,
  DesktopLoading,
  MobileFrame,
  MobileLoading,
  StreamDesktop,
  StreamMobile,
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
            <MobileFrame>
              <Suspense fallback={<MobileLoading />}>
                <StreamMobile avatarSrc={user.avatarSrc} />
              </Suspense>
            </MobileFrame>
            <DesktopFrame>
              <Suspense fallback={<DesktopLoading />}>
                <StreamDesktop user={user} />
              </Suspense>
            </DesktopFrame>
            {children}
          </div>
          <div>Replace with footer</div>
        </div>
      </Theme>
    </UserProvider>
  );
}
