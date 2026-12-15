import Image from 'next/image';

import { AngleLeft } from '@/components/icons';
import { NAVIGATION } from '@/utils/nav-list';

export function DesktopFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative hidden w-fit shrink p-8 lg:block">
      <div className="flex h-full flex-col items-center justify-between rounded-lg border-2 border-white/60 bg-black/10 shadow-lg/50">
        <div className="relative">
          <div className="flex items-center justify-center p-4">
            <span className="sr-only">The Plankton Project Community</span>
            <Image
              alt=""
              src="/brand/full-logo.svg"
              height={36}
              width={32}
              className="h-9 w-8"
              loading="eager"
            />
          </div>
        </div>
        <nav className="relative w-full flex-1">{children}</nav>
      </div>
    </div>
  );
}

export function DesktopLoading() {
  return (
    <ul className="flex h-full flex-1 flex-col justify-between">
      <li>
        <ul>
          {NAVIGATION.map((item) => (
            <li key={item.href}>
              <div className="flex h-12 w-full items-center gap-x-2 bg-transparent px-4 font-medium text-white/30">
                <div className="flex items-center justify-center">
                  <item.icon ariaHidden={true} className="size-6 shrink-0 text-white/30" />
                </div>
                <span className="flex-1">{item.name}</span>
              </div>
            </li>
          ))}
        </ul>
      </li>
      <li className="flex flex-col items-center gap-y-2 px-4">
        <div className="flex h-16 w-full items-center gap-x-1 bg-transparent font-medium text-white/30">
          <Image
            src="/default-avatar.png"
            alt=""
            width={32}
            height={32}
            className="size-8 rounded-full"
          />
          <span>Loading...</span>
        </div>
        <div className="flex h-12 w-full items-center justify-center">
          <AngleLeft ariaHidden className="size-6 text-teal-300" />
        </div>
      </li>
    </ul>
  );
}
