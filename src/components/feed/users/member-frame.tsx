import cx from 'classix';
import { formatDate } from 'date-fns';
import Image from 'next/image';
import { notFound } from 'next/navigation';

import { getMember } from '@/data/feed/users';
import { avatarUrl } from '@/data/storage/avatar';
import { getUserPrefs } from '@/data/user-profile';
import { verifySession } from '@/lib/auth/dal';
import { getColour } from '@/utils/colours';

export async function MemberFrame({ props }: { props: PageProps<'/feed/members/[username]'> }) {
  await verifySession();
  const prefs = await getUserPrefs();

  const { text } = getColour(prefs.colourScheme);

  const { username } = await props.params;
  const member = await getMember(username);

  if (!member) notFound();

  return (
    <div className="mx-auto w-full max-w-3xl p-2 md:p-4 lg:p-8">
      <div className="space-y-4 lg:space-y-6">
        <div className="flex items-center gap-x-4">
          <Image
            src={avatarUrl(member.avatarKey) ?? '/default-avatar.png'}
            width={120}
            height={120}
            alt=""
            className="rounded-full outline-4 outline-white/15"
          />
          <div className="flex flex-col justify-center gap-2">
            <h1 className={cx('font-headline text-4xl font-black lg:text-5xl', text)}>
              @{member.username}
            </h1>
            <div className="flex items-center gap-4 divide-x-2 divide-white/30 text-lg">
              <p className="pr-4 font-medium">{member.region}</p>
              <p className="text-white/80">Joined {formatDate(member.createdAt, 'do MMMM yyyy')}</p>
            </div>
          </div>
        </div>
        <div className="w-full rounded-md bg-black/30 p-4 whitespace-pre-line">{member.bio}</div>
      </div>
    </div>
  );
}
