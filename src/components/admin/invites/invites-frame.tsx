import cx from 'classix';

import { CircleCheck, CircleExclamation } from '@/components/icons';
import { getInvitations } from '@/data/admin/invitations';

export async function InvitesFrame() {
  const invites = await getInvitations();

  return (
    <div className="col-span-2 w-full rounded-md border border-white/60 bg-black/10">
      <div className="p-2 md:p-4">
        <h2 className="text-2xl font-semibold">Invitations</h2>
        <p className="mt-2 text-sm text-zinc-300">
          A list of all the people who have been sent an invitation.
        </p>
        <div className="mt-8 flow-root">
          <div className="inline-block min-w-full py-2 align-middle">
            <table className="min-w-full border-separate border-spacing-0">
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="border-b border-white/60 bg-black/30 py-3.5 pr-3 pl-2 text-left text-sm font-semibold text-white sm:pl-4 lg:pl-6"
                  >
                    Email
                  </th>
                  <th
                    scope="col"
                    className="border-b border-white/60 bg-black/30 px-3 py-3.5 text-left text-sm font-semibold text-white"
                  >
                    Expires
                  </th>
                  <th
                    scope="col"
                    className="border-b border-white/60 bg-black/30 px-3 py-3.5 text-left text-sm font-semibold text-white sm:pr-6 lg:pr-8"
                  >
                    <span className="sr-only">Email Issues</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {invites.map((user, idx) => (
                  <tr key={user.id}>
                    <td
                      className={cx(
                        'w-full py-4 pr-3 pl-2 text-sm font-medium whitespace-nowrap text-white sm:pl-4 lg:pl-6',
                        idx !== invites.length - 1 ? 'border-b border-white/30' : '',
                      )}
                    >
                      {user.email}
                    </td>
                    <td
                      className={cx(
                        'min-w-24 px-3 py-4 text-sm font-medium whitespace-nowrap text-white',
                        idx !== invites.length - 1 ? 'border-b border-white/30' : '',
                      )}
                    >
                      {user.expiresAt.toDateString()}
                    </td>
                    <td
                      className={cx(
                        'flex py-4 pr-2 pl-3 sm:pr-4 lg:pr-6',
                        idx !== invites.length - 1 ? 'border-b border-white/30' : '',
                      )}
                    >
                      {user.emailError ? (
                        <CircleExclamation ariaHidden className="size-4 text-red-400" />
                      ) : (
                        <CircleCheck ariaHidden className="size-4 text-green-400" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
