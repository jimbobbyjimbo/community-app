'use client';

import { Dialog } from '@base-ui/react';
import { cx } from 'classix';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Bars, XMark } from '@/components/icons';
import { ACCOUNT_MENU, NAVIGATION } from '@/utils/nav-list';

import { SignOutMobile } from './sign-out';

const sidebarDialog = Dialog.createHandle();

export function MobileFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="shrink-0 lg:hidden">
      <div className="relative rounded-md border border-white/60 bg-black/10 px-4 py-3 shadow-lg/50 shadow-xs backdrop-blur-3xl sm:px-6 lg:hidden lg:border-2 dark:shadow-none dark:after:pointer-events-none dark:after:absolute dark:after:inset-0 dark:after:border-b dark:after:border-white/10 dark:after:bg-black/10">
        <div className="relative mx-auto flex w-full max-w-3xl items-center justify-between">
          <MobileSidebar>{children}</MobileSidebar>
          <div className="relative">
            <span className="sr-only">The Plankton Project Community</span>
            <Image
              alt=""
              src="/brand/full-logo.svg"
              height={24}
              width={24}
              className="size-6"
              loading="eager"
            />
          </div>
          <Dialog.Trigger handle={sidebarDialog}>
            <Bars ariaHidden className="size-6 text-white" />
          </Dialog.Trigger>
        </div>
      </div>
    </div>
  );
}

function MobileSidebar({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <Dialog.Root handle={sidebarDialog}>
      <Dialog.Portal>
        <Dialog.Backdrop className="ios26 fixed inset-0 bg-black/50 transition-opacity duration-300 ease-linear data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-0 flex w-full flex-1 transform transition duration-300 ease-in-out data-ending-style:-translate-x-full data-starting-style:-translate-x-full">
          <div className="relative flex grow flex-col gap-y-5 overflow-y-auto bg-zinc-50 p-4 sm:p-6 dark:bg-zinc-900 dark:before:pointer-events-none dark:before:absolute dark:before:inset-0">
            <div className="relative flex h-12 shrink-0 items-start justify-between">
              <div className="flex items-center justify-start gap-2">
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
              <Dialog.Close className="rounded-full p-2 outline-2 outline-zinc-200">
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
                            'group flex items-center justify-start gap-x-1 rounded-sm bg-transparent p-1 font-medium transition-all duration-200 ease-in-out',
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
                <div className="space-y-2 border-t border-zinc-200">
                  {children}
                  <ul className="space-y-4">
                    {ACCOUNT_MENU.map((item) => (
                      <li key={item.href}>
                        <Dialog.Close className="w-full">
                          <Link
                            href={item.href}
                            aria-disabled={pathname === item.href}
                            className={cx(
                              'flex items-center justify-start gap-x-1 rounded-sm bg-transparent p-1 font-medium transition-all duration-200 ease-in-out',
                              pathname === item.href
                                ? 'cursor-default text-zinc-950 dark:text-white'
                                : 'text-zinc-600 hover:bg-zinc-300 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white',
                            )}
                          >
                            {item.name}
                          </Link>
                        </Dialog.Close>
                      </li>
                    ))}
                    <SignOutMobile />
                  </ul>
                </div>
              </div>
            </nav>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function MobileAvatarLoading() {
  return (
    <div className="flex h-16 w-full items-center gap-x-1 bg-transparent font-medium">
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
