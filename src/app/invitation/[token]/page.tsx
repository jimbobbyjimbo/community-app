import Image from 'next/image';

import { ContainerStd } from '@/components/global/container';

export default async function InvitePage(props: PageProps<'/invitation/[token]'>) {
  const { token } = await props.params;
  return (
    <ContainerStd className="flex h-full flex-col items-center justify-center overflow-y-auto">
      <div className="mx-auto w-full max-w-xl space-y-6 rounded-lg border-2 border-white/30 bg-black/5 p-4 shadow-xl/50 md:p-6 lg:space-y-8 lg:p-12">
        <div className="flex flex-col items-center gap-4 md:flex-row lg:justify-center">
          <div className="w-15 md:w-20">
            <Image
              src="/brand/ppc-white-txt-logo.svg"
              alt="The Plankton Project Community"
              height={96}
              width={504}
              loading="eager"
              className="mx-auto"
            />
          </div>
          <div className="flex flex-col items-center md:items-start">
            <h1 className="font-headline text-2xl font-bold text-white lg:text-3xl">
              The Plankton Project
            </h1>
            <h2 className="font-headline text-5xl font-black text-sky-400">Community</h2>
          </div>
        </div>
        Sign-up here with ${token}
      </div>
    </ContainerStd>
  );
}
