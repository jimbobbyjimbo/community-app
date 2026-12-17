import { Menu } from '@base-ui/react';
import { cx } from 'classix';
import Image from 'next/image';

import { getUserProfile } from '@/data/user-profile';

import { AdminMenu } from './admin-menu';
import { SignOut } from './sign-out';

const ACCOUNT_MENU = [
  { name: 'My Profile', href: '/feed/account?opt=profile' },
  { name: 'Preferences', href: '/feed/account?opt=preferences' },
  { name: 'Security', href: '/feed/account?opt=security' },
];

export async function StreamDesktopAvatar({ fullSidebar }: { fullSidebar: boolean }) {
  const user = await getUserProfile();

  return (
    <div className="flex flex-col">
      {user.role === 'admin' && <AdminMenu />}
      <Menu.Root>
        <Menu.Trigger
          className={cx(
            'group flex flex-col items-center bg-transparent font-medium text-white/30 transition duration-200 ease-in-out hover:bg-black/30 hover:text-white',
            fullSidebar && user.username.length > 0
              ? 'w-full gap-2 py-2'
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
        </Menu.Trigger>
        {fullSidebar && user.username.length > 0 && (
          <span aria-hidden="true" className="text-xs">{`@${user.username}`}</span>
        )}
        <Menu.Portal keepMounted={true}>
          <Menu.Positioner side="right" align="end" sideOffset={6}>
            <Menu.Popup className="rounded bg-zinc-100 py-1 shadow-md/20 dark:bg-zinc-800">
              <div className="flex flex-col divide-y divide-zinc-300 dark:divide-y-600">
                {ACCOUNT_MENU.map((item) => (
                  <Menu.LinkItem
                    key={item.href}
                    href={item.href}
                    className="bg-transparent px-3 py-1 text-sm/6 font-medium transition duration-200 ease-out hover:bg-black/10"
                  >
                    {item.name}
                  </Menu.LinkItem>
                ))}
                <SignOut />
              </div>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  );
}
