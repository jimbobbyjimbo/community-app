import cx from 'classix';

import { getWaitlist } from '@/data/admin/waitlist';
import { getUserPrefs } from '@/data/user-profile';
import { getColour } from '@/utils/colours';

import { ActionButtons } from './action-buttons';

export async function WaitlistFrame() {
  const prefs = await getUserPrefs();
  const waitlist = await getWaitlist();

  const { text, tab } = getColour(prefs.colourScheme);

  return (
    <div className="col-span-2 w-full rounded-md border border-white/60 bg-black/10 lg:col-span-4">
      <div className="p-2 md:p-4">
        <h2 className="text-2xl font-semibold">Waitlist</h2>
        <p className="mt-2 text-sm text-zinc-300">
          A list of all the people who have signed up and need to be invited or rejected.
        </p>
        <div className="mt-8 flow-root">
          <div className="inline-block min-w-full py-2 align-middle">
            <table className="min-w-full border-separate border-spacing-0">
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="border-b border-white/60 bg-black/10 py-3.5 pr-3 pl-2 text-left text-sm font-semibold text-white sm:pl-4 lg:pl-6"
                  >
                    Email
                  </th>
                  <th
                    scope="col"
                    className="border-b border-white/60 bg-black/10 px-3 py-3.5 text-left text-sm font-semibold text-white"
                  >
                    Member Type
                  </th>
                  <th
                    scope="col"
                    className="border-b border-white/60 bg-black/10 px-3 py-3.5 text-left text-sm font-semibold text-white"
                  >
                    Date
                  </th>
                  <th
                    scope="col"
                    className="border-b border-white/60 bg-black/10 px-3 py-3.5 text-left text-sm font-semibold text-white sm:pr-6 lg:pr-8"
                  >
                    <span className="sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {waitlist.map((user, idx) => (
                  <tr key={user.id}>
                    <td
                      className={cx(
                        'w-full py-4 pr-3 pl-2 text-sm font-medium whitespace-nowrap text-white sm:pl-4 lg:pl-6',
                        idx !== waitlist.length - 1 ? 'border-b border-white/30' : '',
                      )}
                    >
                      {user.email}
                    </td>
                    <td
                      className={cx(
                        'min-w-36 px-3 py-4 text-sm tracking-wide whitespace-nowrap text-white uppercase',
                        idx !== waitlist.length - 1 ? 'border-b border-white/30' : '',
                      )}
                    >
                      {user.type}
                    </td>
                    <td
                      className={cx(
                        'min-w-48 px-3 py-4 text-sm font-medium whitespace-nowrap text-white',
                        idx !== waitlist.length - 1 ? 'border-b border-white/30' : '',
                      )}
                    >
                      {user.createdAt.toDateString()}
                    </td>
                    <td
                      className={cx(
                        'flex py-4 pr-2 pl-3 sm:pr-4 lg:pr-6',
                        idx !== waitlist.length - 1 ? 'border-b border-white/30' : '',
                      )}
                    >
                      <ActionButtons id={user.id} />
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
