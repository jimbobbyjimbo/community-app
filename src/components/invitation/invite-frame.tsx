import { fetchEmail } from '@/data/auth/invites';

import { InviteSignUpForm } from './invite-sign-up-form';

export async function InviteFrame({ props }: { props: PageProps<'/auth/invite'> }) {
  const { token } = await props.searchParams;
  if (!token || typeof token !== 'string') return <p>No token found.</p>;

  const res = await fetchEmail(token);
  if (!res || !res.inviteOk) return <p>{res.message}</p>;

  if (!res.email) return <p>{res.message}</p>;

  return <InviteSignUpForm email={res.email} token={token} />;
}
