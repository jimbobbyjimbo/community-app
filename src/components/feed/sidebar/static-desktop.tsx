'use client';

import cx from 'classix';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { AngleLeft } from '@/components/icons';
import { usePrefs } from '@/lib/providers/user-provider';
import { getColour } from '@/utils/colours';
import { NAVIGATION } from '@/utils/nav-list';

export function DesktopFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { sidebar, set, colourScheme } = usePrefs();

  const fullSidebar = sidebar === 'wide';
  const { tab, text } = getColour(colourScheme);
  return (
    <aside className="hidden h-full shrink-0 flex-col items-center justify-between rounded-lg border-2 border-white/60 bg-black/10 shadow-lg/50 lg:flex">
      <div className="relative">
        <div className="flex items-center justify-center p-4">
          <span className="sr-only">The Plankton Project Community</span>
          <Image
            alt=""
            src="/brand/full-logo.svg"
            height={36}
            width={32}
            className="h-9 w-8"
            loading="eager"
          />
        </div>
      </div>
      <nav className="relative w-full flex-1">
        <ul className="flex h-full flex-1 flex-col justify-between">
          <li>
            <ul>
              {NAVIGATION.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-disabled={pathname === item.href}
                    className={cx(
                      'group flex h-12 items-center bg-transparent font-medium transition-all duration-200 ease-in-out',
                      pathname === item.href
                        ? 'cursor-default text-white'
                        : 'text-white/30 hover:bg-black/30 hover:text-white',
                      fullSidebar
                        ? 'w-full gap-x-2 px-4'
                        : 'mx-auto w-12 justify-center rounded-md',
                    )}
                  >
                    {pathname === item.href && (
                      <div className={cx('absolute left-0.5 h-8 w-0.5 rounded-full', tab)} />
                    )}
                    <div className="flex items-center justify-center">
                      <item.icon
                        ariaHidden={true}
                        className={cx(
                          'size-6 shrink-0',
                          pathname === item.href
                            ? 'text-white'
                            : 'text-white/30 group-hover:text-white',
                        )}
                      />
                    </div>
                    {fullSidebar && <span className="flex-1">{item.name}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
          <li className={cx('flex flex-col items-center gap-y-2', fullSidebar ? 'my-0' : 'my-2')}>
            {children}
            <button
              onClick={() => (fullSidebar ? set('sidebar', 'narrow') : set('sidebar', 'wide'))}
              className={cx(
                'flex h-12 items-center justify-center hover:bg-black/30',
                text,
                fullSidebar ? 'w-full' : 'w-12 justify-center rounded-full',
              )}
            >
              <span className="sr-only">Expand or shrink sidebar</span>
              <AngleLeft
                ariaHidden
                className={cx(
                  'size-6 transition-transform duration-200 ease-out',
                  fullSidebar ? 'rotate-0' : 'rotate-180',
                )}
              />
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
}

export function DesktopAvatarLoading() {
  return (
    <div className="flex h-16 w-full items-center gap-x-1 bg-transparent font-medium text-white/30">
      <Image
        src="/default-avatar.png"
        alt=""
        width={32}
        height={32}
        className="size-8 rounded-full"
      />
      <span>Loading...</span>
    </div>
  );
}
