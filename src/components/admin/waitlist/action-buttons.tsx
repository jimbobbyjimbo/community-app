'use client';

import { useTransition } from 'react';

import { rejectInvitation, sendInvitation } from '@/actions/auth/invitation';
import { Spinner } from '@/components/icons';
import { useToastActions } from '@/lib/hooks/toast-hook';

function InvitedLabel() {
  return (
    <div className="flex h-6 w-29">
      <div className="mx-auto flex w-24 items-center justify-center rounded border border-green-400 text-xs/4 font-medium text-green-400">
        Invited
      </div>
    </div>
  );
}

function RejectedLabel() {
  return (
    <div className="flex h-6 w-29">
      <div className="mx-auto flex w-24 justify-center rounded border border-red-400 text-xs/4 font-medium text-red-400">
        Rejected
      </div>
    </div>
  );
}

function InviteButton({ id, label }: { id: string; label: string }) {
  const [pending, startTransition] = useTransition();
  const toast = useToastActions();

  function handleInvite() {
    startTransition(async () => {
      const res = await sendInvitation(id);
      toast.current.add({ type: res.ok ? 'success' : 'error', description: res.message });
    });
  }

  return (
    <button
      type="button"
      onClick={handleInvite}
      disabled={pending}
      className="flex w-14 justify-center rounded bg-green-200 py-1 text-xs/4 font-medium text-green-950 hover:bg-green-300"
    >
      {pending ? <Spinner ariaHidden className="size-4 animate-spin" /> : label}
    </button>
  );
}

function RejectButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  const toast = useToastActions();

  function handleReject() {
    startTransition(async () => {
      const res = await rejectInvitation(id);
      toast.current.add({ type: res.ok ? 'success' : 'error', description: res.message });
    });
  }

  return (
    <button
      type="button"
      onClick={handleReject}
      disabled={pending}
      className="flex w-14 justify-center rounded bg-red-200 py-1 text-xs/4 font-medium text-red-950 hover:bg-red-300"
    >
      {pending ? <Spinner ariaHidden className="size-4 animate-spin" /> : 'Reject'}
    </button>
  );
}

export function ActionButtons({ id, status }: { id: string; status: string }) {
  if (status === 'invite_sent') return <InvitedLabel />;
  if (status === 'rejected') return <RejectedLabel />;

  if (status === 'invite_sent')
    return (
      <div className="flex gap-1">
        <InvitedLabel />
        <InviteButton id={id} label="Resend" />
      </div>
    );

  return (
    <div className="flex gap-1">
      <InviteButton id={id} label="Resend" />
      <RejectButton id={id} />
    </div>
  );
}
