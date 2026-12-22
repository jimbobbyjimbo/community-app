import { Menu } from '@base-ui/react';

import { getUserProfile } from '@/data/user-profile';
import { ACCOUNT_MENU } from '@/utils/nav-list';

import { AdminMenu } from './admin-menu';
import { AvatarTrigger } from './avatar-trigger';
import { SignOut } from './sign-out';

export async function StreamDesktopAvatar() {
  const user = await getUserProfile();

  return (
    <div className="flex flex-col">
      {user.role === 'admin' && <AdminMenu />}
      <Menu.Root>
        <AvatarTrigger username={user.username} avatarSrc={user.avatarSrc} />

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
