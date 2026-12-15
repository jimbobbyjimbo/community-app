import Image from 'next/image';
import Link from 'next/link';

import { getUserProfile } from '@/data/user-profile';

export async function StreamMobileAvatar() {
  const { avatarSrc } = await getUserProfile();
  return (
    <div className="relative flex h-8 w-full shrink-0 items-center justify-between">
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
