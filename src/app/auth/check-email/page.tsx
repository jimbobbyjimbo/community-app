import Image from 'next/image';
import { Suspense } from 'react';

import { CheckEmail } from '@/components/auth/check-email';
import { ContainerStd } from '@/components/global/container';

export default async function CheckEmailPage(props: PageProps<'/auth/check-email'>) {
  return (
    <ContainerStd className="flex h-full flex-col items-center justify-center overflow-y-auto">
      <div className="mx-auto w-full max-w-xl space-y-6 rounded-lg border-2 border-white/30 bg-black/5 p-4 shadow-xl/50 md:p-6 lg:space-y-8 lg:p-12">
        <div className="h-10 md:h-24">
          <Image
            src="/brand/ppc-white-txt-logo.svg"
            alt="The Plankton Project Community"
            height={96}
            width={504}
            loading="eager"
            className="mx-auto"
          />
        </div>
        <Suspense>
          <CheckEmail props={props} />
        </Suspense>
      </div>
    </ContainerStd>
  );
}
