import { cx } from 'classix';
import Image from 'next/image';
import Link from 'next/link';

import { getUserProfile } from '@/data/user-profile';

export async function StreamDesktopAvatar({ fullSidebar }: { fullSidebar: boolean }) {
  const user = await getUserProfile();

  return (
    <Link
      href="/feed/account"
      className={cx(
        'group flex flex-col items-center bg-transparent font-medium text-white/30 transition-all duration-200 ease-in-out hover:bg-black/30 hover:text-white',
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
      <span className="sr-only">Your account</span>
      {fullSidebar && user.username.length > 0 && (
        <span aria-hidden="true" className="text-xs">{`@${user.username}`}</span>
      )}
    </Link>
  );
}
