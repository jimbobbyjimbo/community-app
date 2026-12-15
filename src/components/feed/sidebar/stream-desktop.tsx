'use client';

import { cx } from 'classix';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { AngleLeft, FloppyDisk, House, Users, UsersCrown } from '@/components/icons';
import { usePrefs } from '@/lib/providers/user-provider';
import { ColourTab } from '@/utils/colours';

const NAVIGATION = [
  { name: 'Feed', href: '/feed', icon: House },
  { name: 'Drafts', href: '/drafts', icon: FloppyDisk },
  { name: 'Following', href: '/following', icon: Users },
  { name: 'Followers', href: '/followers', icon: UsersCrown },
];

import type { ExtUserProfile } from '@/data/user-profile';

export function StreamDesktop({ user }: { user: ExtUserProfile }) {
  const pathname = usePathname();
  const { sidebar, set, colourScheme } = usePrefs();

  const fullSidebar = sidebar === 'wide';
  const { tab, text } = ColourTab(colourScheme);
  return (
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
                  fullSidebar ? 'w-full gap-x-2 px-4' : 'mx-auto w-12 justify-center rounded-md',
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
        <Link
          href="account"
          className={cx(
            'group flex items-center bg-transparent font-medium text-white/30 transition-all duration-200 ease-in-out hover:bg-black/30 hover:text-white',
            fullSidebar && user.username.length > 0
              ? 'h-16 w-full gap-x-1'
              : 'size-12 justify-center rounded-full',
          )}
        >
          <Image
            src={user.avatarSrc ?? '/default-avatar.png'}
            alt=""
            width={32}
            height={32}
            className="size-8 rounded-full"
          />
          <span className="sr-only">Your account</span>
          {fullSidebar && user.username.length > 0 && (
            <span aria-hidden="true">{`@${user.username}`}</span>
          )}
        </Link>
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
  );
}
