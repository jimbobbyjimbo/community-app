import { Menu } from '@base-ui/react';
import { cx } from 'classix';
import Image from 'next/image';

import { getUserProfile } from '@/data/user-profile';
import { ACCOUNT_MENU } from '@/utils/nav-list';

import { AdminMenu } from './admin-menu';
import { SignOut } from './sign-out';

export async function StreamDesktopAvatar({ fullSidebar }: { fullSidebar: boolean }) {
  const user = await getUserProfile();

  return (
    <div className="flex flex-col">
      {user.role === 'admin' && <AdminMenu />}
      <Menu.Root>
        <Menu.Trigger
          className={cx(
            'group flex items-center gap-2 font-medium text-white/30 transition duration-200 ease-in-out hover:text-white',
            fullSidebar && user.username.length > 0 ? 'w-full flex-col py-2' : 'justify-center',
          )}
        >
          <div
            className={cx(
              'relative rounded-full outline-2 outline-white/30 group-hover:outline-white',
              fullSidebar ? 'size-10' : 'size-8',
            )}
          >
            <Image
              src={user.avatarSrc ?? '/default-avatar.png'}
              alt=""
              fill
              className="rounded-full object-cover"
            />
          </div>
          {fullSidebar && user.username.length > 0 && (
            <span aria-hidden="true" className="text-xs">{`@${user.username}`}</span>
          )}
        </Menu.Trigger>

        <Menu.Portal keepMounted={true}>
          <Menu.Positioner side="right" align="end" sideOffset={6}>
            <Menu.Popup className="flex flex-col rounded bg-zinc-100 py-1 shadow-md/20">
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
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  );
}
