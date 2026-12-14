'use client';

import { Dialog } from '@base-ui/react';
import { cx } from 'classix';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { usePrefs } from '@/lib/providers/user-provider';
import { ColourTab } from '@/utils/colours';

import { AngleLeft, Bars, FloppyDisk, House, Users, UsersCrown, XMark } from '../icons';

const sidebarDialog = Dialog.createHandle();

const NAVIGATION = [
  { name: 'Feed', href: '/feed', icon: House },
  { name: 'Drafts', href: '/drafts', icon: FloppyDisk },
  { name: 'Following', href: '/following', icon: Users },
  { name: 'Followers', href: '/followers', icon: UsersCrown },
];

import type { ExtUserProfile } from '@/data/user-profile';

export function MobileSidebar() {
  const pathname = usePathname();
  return (
    <Dialog.Root handle={sidebarDialog}>
      <Dialog.Portal>
        <Dialog.Backdrop className="ios26 fixed inset-0 bg-black/50 transition-opacity duration-300 ease-linear data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-0 flex w-full flex-1 transform transition duration-300 ease-in-out data-ending-style:-translate-x-full data-starting-style:-translate-x-full">
          <div className="relative flex grow flex-col gap-y-5 overflow-y-auto bg-zinc-50 px-6 pb-2 dark:bg-zinc-900 dark:before:pointer-events-none dark:before:absolute dark:before:inset-0">
            <div className="relative flex h-24 shrink-0 items-center justify-between">
              <div className="flex items-center gap-2">
                <Image
                  alt="The Plankton Project"
                  src="/brand/full-logo.svg"
                  height={36}
                  width={32}
                  className="h-9 w-8"
                  loading="eager"
                />
                <h1 className="font-headline font-extrabold text-zinc-900 dark:text-white">
                  Community
                </h1>
              </div>
              <Dialog.Close className="-m-2 rounded-full p-2 outline-1 outline-zinc-200">
                <XMark ariaHidden={true} className="size-3 text-zinc-800" />
              </Dialog.Close>
            </div>
            <nav className="flex flex-1 flex-col">
              <div className="flex flex-1 flex-col gap-y-7">
                <ul className="space-y-4">
                  {NAVIGATION.map((item) => (
                    <li key={item.href}>
                      <Dialog.Close className="w-full">
                        <Link
                          href={item.href}
                          aria-disabled={pathname === item.href}
                          className={cx(
                            'group flex items-center justify-start gap-x-1 rounded-sm bg-transparent p-1 text-sm/6 font-medium transition-all duration-200 ease-in-out',
                            pathname === item.href
                              ? 'cursor-default text-zinc-950 dark:text-white'
                              : 'text-zinc-600 hover:bg-zinc-300 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white',
                          )}
                        >
                          <div className="flex h-5 w-5 items-center justify-center">
                            <item.icon
                              ariaHidden={true}
                              className={cx(
                                'size-4 shrink-0',
                                pathname === item.href
                                  ? 'text-zinc-950 dark:text-white'
                                  : 'text-zinc-600 group-hover:text-zinc-800 dark:text-zinc-400 dark:group-hover:text-white',
                              )}
                            />
                          </div>
                          {item.name}
                        </Link>
                      </Dialog.Close>
                    </li>
                  ))}
                </ul>
              </div>
            </nav>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function MobileProfile({ avatarSrc }: { avatarSrc: string | null }) {
  return (
    <div className="sticky top-0 z-40 flex items-center gap-x-6 border-b border-white/60 bg-black/10 px-4 py-4 shadow-lg/50 shadow-xs sm:px-6 lg:hidden dark:shadow-none dark:after:pointer-events-none dark:after:absolute dark:after:inset-0 dark:after:border-b dark:after:border-white/10 dark:after:bg-black/10">
      <Dialog.Trigger handle={sidebarDialog}>
        <Bars ariaHidden={true} className="size-6 text-white" />
      </Dialog.Trigger>
      <div className="flex-1 text-sm/6 font-semibold text-white">Dashboard</div>
      <Link href="account">
        <span className="sr-only">Your account</span>
        <Image
          src={avatarSrc ?? '/default-avatar.png'}
          alt=""
          width={32}
          height={32}
          className="outline-teal-8-l size-8 rounded-full outline outline-offset-1"
        />
      </Link>
    </div>
  );
}

export function MobileProfileLoading() {
  return (
    <div className="bg-zinc-10-l sticky top-0 z-40 flex items-center gap-x-6 px-4 py-4 shadow-xs sm:px-6 lg:hidden dark:shadow-none dark:after:pointer-events-none dark:after:absolute dark:after:inset-0 dark:after:border-b dark:after:border-white/10 dark:after:bg-black/10">
      <Dialog.Trigger handle={sidebarDialog}>
        <Bars ariaHidden={true} className="size-6 text-white" />
      </Dialog.Trigger>
      <div className="flex-1 text-sm/6 font-semibold text-white">Dashboard</div>
      <div>
        <span className="sr-only">Your account</span>
        <Image
          src="/default-avatar.png"
          alt=""
          width={32}
          height={32}
          className="outline-teal-8-l size-8 rounded-full outline outline-offset-1"
        />
      </div>
    </div>
  );
}

export function DesktopSidebar({ user }: { user: ExtUserProfile }) {
  const pathname = usePathname();
  const { sidebar, set, colourScheme } = usePrefs();

  const fullSidebar = sidebar === 'wide';
  const { tab, text } = ColourTab(colourScheme);

  return (
    <div className="relative hidden w-fit shrink p-8 lg:block">
      <div className="flex h-full flex-col items-center justify-between rounded-lg border-2 border-white/60 bg-black/10 shadow-lg/50">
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
            {fullSidebar && (
              <h1 className="font-headline ml-1 font-extrabold text-blue-400" aria-hidden>
                Community
              </h1>
            )}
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
        </nav>
      </div>
    </div>
  );
}

export function DesktopSidebarLoading() {
  return (
    <div className="relative w-fit grow overflow-y-auto p-6">
      <div className="bg-teal-2-l flex h-full w-full min-w-54 flex-col gap-y-6 rounded-xl px-6 shadow-lg lg:rounded-2xl">
        <div className="relative -mx-2 mt-4">
          <div className="flex items-center justify-center gap-1.5">
            <span className="sr-only">The Plankton Project Community</span>
            <Image
              alt=""
              src="/brand/full-logo.svg"
              height={32}
              width={26}
              className="size-8"
              loading="eager"
            />
            <h1
              className="text-blue-10-l dark:text-blue-11-d font-headline text-xl font-black"
              aria-hidden
            >
              Community
            </h1>
          </div>
        </div>
        <nav className="relative flex-1">
          <ul role="list" className="flex h-full flex-1 flex-col justify-between">
            <li>
              <ul role="list" className="-mx-2 space-y-4">
                {NAVIGATION.map((item) => (
                  <li key={item.href}>
                    <div className="text-zinc-8-l border-teal-5-l shadow-teal-5-d/20 flex scale-95 items-center justify-start gap-x-3 rounded-lg border bg-white px-4 py-2 text-sm/6 font-semibold shadow-none">
                      <item.icon ariaHidden={true} className="text-zinc-8-l size-4 shrink-0" />
                      {item.name}
                    </div>
                  </li>
                ))}
              </ul>
            </li>
            <li className="-mx-6">
              <div className="text-zinc-10-l outline-teal-1-l flex items-center gap-x-2 overflow-hidden rounded-b-lg p-6 text-xs/6 font-semibold outline-1">
                <Image
                  src="/default-avatar.png"
                  alt=""
                  width={32}
                  height={32}
                  className="outline-teal-8-l size-8 rounded-full outline outline-offset-1"
                />
                <span className="sr-only">Your account</span>
                <span aria-hidden="true">Loading...</span>
              </div>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
