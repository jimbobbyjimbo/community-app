import cx from 'classix';

import { getUserPrefs } from '@/data/user-profile';
import { getColour } from '@/utils/colours';

export async function AdminDashboard({ children }: { children: React.ReactNode }) {
  const prefs = await getUserPrefs();

  const { text } = getColour(prefs.colourScheme);

  return (
    <div className="max-w-8xl mx-auto w-full p-2 md:p-4 lg:p-8">
      <div className="space-y-4 lg:space-y-6">
        <h1 className={cx('font-headline text-4xl font-black lg:text-5xl', text)}>Admin</h1>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6 lg:gap-6">
          {children}
        </div>
      </div>
    </div>
  );
}
