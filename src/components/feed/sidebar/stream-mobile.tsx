import Image from 'next/image';

import { getUserProfile } from '@/data/user-profile';

import { AdminMenu } from './admin-menu';

export async function StreamMobileAvatar() {
  const user = await getUserProfile();

  return (
    <div className="flex flex-col">
      <div className="flex h-16 w-full items-center gap-x-1 bg-transparent font-medium">
        <Image
          src={user.avatarSrc ?? '/default-avatar.png'}
          alt=""
          width={32}
          height={32}
          className="size-8 rounded-full"
        />
        <span>@{user.username}</span>
      </div>

      {user.role === 'admin' && <AdminMenu />}
    </div>
  );
}
