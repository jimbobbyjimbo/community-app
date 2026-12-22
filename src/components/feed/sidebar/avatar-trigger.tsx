'use client';

import { Menu } from '@base-ui/react';
import cx from 'classix';
import Image from 'next/image';

import { usePrefs } from '@/lib/providers/user-provider';

export function AvatarTrigger({
  username,
  avatarSrc,
}: {
  username: string;
  avatarSrc: string | null;
}) {
  const { sidebar } = usePrefs();
  const fullSidebar = sidebar === 'wide';
  const showName = fullSidebar && username.length > 0;

  return (
    <Menu.Trigger
      aria-label="Account menu"
      className={cx(
        'group flex items-center gap-2 font-medium text-white/30 transition duration-200 ease-in-out hover:text-white',
        showName ? 'w-full flex-col py-2' : 'justify-center',
      )}
    >
      <div
        className={cx(
          'relative rounded-full outline-2 outline-white/30 group-hover:outline-white',
          fullSidebar ? 'size-10' : 'size-8',
        )}
      >
        <Image
          src={avatarSrc ?? '/default-avatar.png'}
          alt=""
          fill
          className="rounded-full object-cover"
        />
      </div>
      {showName && <span aria-hidden="true" className="text-xs">{`@${username}`}</span>}
    </Menu.Trigger>
  );
}
