import { authorColumns, avatar } from '@/data/storage/avatar';
import { dbr } from '@/db/drizzle';
import 'server-only';

export async function getMember(username: string) {
  const member = await dbr.query.userProfile.findFirst({
    where: { username },
    columns: { ...authorColumns, bio: true, region: true, createdAt: true },
  });
  return member ? { ...member, avatarSrc: avatar(member) } : null;
}
