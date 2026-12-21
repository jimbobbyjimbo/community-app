'use client';

import { useState } from 'react';

import { sendInvitation } from '@/actions/auth/invitation';
import { Spinner } from '@/components/icons';

type StatusType = 'loading' | 'success' | 'error' | 'default';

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

export function ActionButtons({ id, status }: { id: string; status: string }) {
  if (status === 'invite_sent') return <InvitedLabel />;
  if (status === 'rejected') return <RejectedLabel />;

  const [initialState, setInitialState] = useState<boolean>(true);
  const [invStatus, setInvStatus] = useState<StatusType>('success');
  const [rejStatus] = useState<StatusType>('default');

  async function handleInvitation() {
    setInvStatus('loading');
    const res = await sendInvitation(id);
    if (res.ok) {
      setInvStatus('success');
      setInitialState(false);
    } else {
      setTimeout(() => {
        setInvStatus('error');
      }, 3000);
      setInvStatus('default');
    }
  }

  return (
    <div>
      {initialState && (
        <div className="flex gap-1">
          <button
            onClick={() => handleInvitation()}
            className="flex w-14 justify-center rounded bg-green-200 py-1 text-xs/4 font-medium text-green-950 hover:bg-green-300"
            type="button"
          >
            {invStatus === 'loading' ? (
              <Spinner ariaHidden className="size-4 animate-spin" />
            ) : invStatus === 'error' ? (
              'Error!'
            ) : (
              'Invite'
            )}
          </button>
          <button
            className="flex w-14 justify-center rounded bg-red-200 py-1 text-xs/4 font-medium text-red-950 hover:bg-red-300"
            type="button"
          >
            {rejStatus === 'loading' ? (
              <Spinner ariaHidden className="size-4 animate-spin" />
            ) : rejStatus === 'error' ? (
              'Error!'
            ) : (
              'Reject'
            )}
          </button>
        </div>
      )}
      {!initialState && (invStatus === 'success' ? <InvitedLabel /> : <RejectedLabel />)}
    </div>
  );
}
