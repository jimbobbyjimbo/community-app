'use client';

import cx from 'classix';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { ClipboardUser } from '@/components/icons';
import { usePrefs } from '@/lib/providers/user-provider';
import { getColour } from '@/utils/colours';

export function AdminMenu() {
  const pathname = usePathname();
  const { sidebar, colourScheme } = usePrefs();

  const { tab } = getColour(colourScheme);

  const fullSidebar = sidebar === 'wide';
  const currentPage = pathname === '/feed/admin';

  return (
    <nav className="relative w-full flex-1">
      <Link
        href="/feed/admin"
        aria-disabled={currentPage}
        className={cx(
          'group flex h-12 items-center bg-transparent font-medium transition-all duration-200 ease-in-out',
          currentPage
            ? 'cursor-default text-white'
            : 'text-white/30 hover:bg-black/30 hover:text-white',
          fullSidebar ? 'w-full gap-x-2 px-4' : 'mx-auto w-12 justify-center rounded-md',
        )}
      >
        {currentPage && <div className={cx('absolute left-0.5 h-8 w-0.5 rounded-full', tab)} />}
        <div className="flex items-center justify-center">
          <ClipboardUser
            ariaHidden={true}
            className={cx(
              'size-6 shrink-0',
              currentPage ? 'text-white' : 'text-white/30 group-hover:text-white',
            )}
          />
        </div>
        {fullSidebar && <span className="flex-1">Admin</span>}
      </Link>
    </nav>
  );
}
