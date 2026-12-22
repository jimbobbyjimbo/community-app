import Image from 'next/image';

import { ContainerStd } from '@/components/global/container';

export function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <ContainerStd className="flex h-full flex-col items-center justify-center overflow-y-auto">
      <div className="mx-auto w-full max-w-xl rounded-lg border-2 border-white/60 bg-black/5 p-4 shadow-xl/50 md:p-6 lg:p-12">
        <div className="flex flex-col items-center gap-4 md:gap-6">
          <div className="relative h-16 w-full md:h-20 lg:h-24">
            <Image
              src="/brand/ppc-white-txt-logo.svg"
              alt="The Plankton Project Community"
              fill
              loading="eager"
              className="mx-auto object-contain"
            />
          </div>
          {children}
        </div>
      </div>
    </ContainerStd>
  );
}
