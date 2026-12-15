import Image from 'next/image';

import { Bars } from '@/components/icons';

export function MobileFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky top-0 z-40 flex min-h-8 items-center gap-x-6 border-b border-white/60 bg-black/10 px-4 py-4 shadow-lg/50 shadow-xs sm:px-6 lg:hidden dark:shadow-none dark:after:pointer-events-none dark:after:absolute dark:after:inset-0 dark:after:border-b dark:after:border-white/10 dark:after:bg-black/10">
      {children}
    </div>
  );
}

export function MobileLoading() {
  return (
    <div className="relative flex h-8 w-full shrink-0 items-center justify-between">
      <div className="flex items-center gap-2">
        <Bars ariaHidden={true} className="size-6 text-white" />
        <div className="flex-1 text-sm/6 font-semibold text-white">Dashboard</div>
      </div>

      <div>
        <span className="sr-only">Your account</span>
        <Image
          src="/default-avatar.png"
          alt=""
          width={32}
          height={32}
          className="outline-teal-8-l size-8 rounded-full outline outline-offset-1"
        />
      </div>
    </div>
  );
}
