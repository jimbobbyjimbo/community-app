export const instant = false;

import { Tooltip } from '@base-ui/react/tooltip';
import { Suspense, type ReactNode } from 'react';

import { Footer } from '@/components/feed/footer';
import { MainFrame } from '@/components/feed/main/frame';
import {
  DesktopAvatarLoading,
  DesktopFrame,
  MobileAvatarLoading,
  MobileFrame,
  StreamDesktopAvatar,
  StreamMobileAvatar,
} from '@/components/feed/sidebar';
import { Theme } from '@/components/feed/theme';
import { getUserPrefs } from '@/data/user-profile';
import { UserProvider } from '@/lib/providers/user-provider';

export default async function FeedLayout({ children }: { children: ReactNode }) {
  const initialPrefs = await getUserPrefs();

  return (
    <UserProvider initialPrefs={initialPrefs}>
      <Theme colour={initialPrefs.colourScheme}>
        <Tooltip.Provider>
          <div className="flex h-dvh flex-col gap-2 p-2 text-zinc-100 md:p-6 lg:gap-4 lg:p-8">
            <MobileFrame>
              <Suspense fallback={<MobileAvatarLoading />}>
                <StreamMobileAvatar />
              </Suspense>
            </MobileFrame>

            <div className="flex min-h-0 flex-1 gap-2 lg:gap-4">
              <DesktopFrame>
                <Suspense fallback={<DesktopAvatarLoading />}>
                  <StreamDesktopAvatar fullSidebar={initialPrefs.sidebar === 'wide'} />
                </Suspense>
              </DesktopFrame>

              <MainFrame>{children}</MainFrame>
            </div>

            <Footer />
          </div>
        </Tooltip.Provider>
      </Theme>
    </UserProvider>
  );
}
