import Image from 'next/image';

import { Waitlist } from '@/components/auth/waitlist';
import { ContainerStd } from '@/components/global/container';

export default function Home() {
  return (
    <ContainerStd className="flex h-full flex-col items-center justify-center overflow-y-auto">
      <div className="mx-auto w-full max-w-2xl space-y-6 rounded-lg border-2 border-white/30 bg-black/5 p-4 shadow-xl/50 md:p-6 lg:space-y-8 lg:p-12">
        <div className="flex flex-col items-center gap-6 md:flex-row lg:justify-center">
          <div className="w-30 md:w-40">
            <Image
              src="/brand/full-logo.svg"
              alt="The Plankton Project logo"
              height={320}
              width={282}
              loading="eager"
              className="object-contain"
              style={{ height: 'auto', width: 'auto' }}
            />
          </div>
          <div className="flex flex-col items-center md:items-start">
            <h1 className="font-headline text-2xl font-bold text-white md:text-3xl lg:text-4xl">
              The Plankton Project
            </h1>
            <h2 className="font-headline text-6xl font-black text-sky-400">Community</h2>
          </div>
        </div>
        <div className="space-y-4 px-4">
          <h3 className="text-center text-4xl font-black text-yellow-400 lg:text-6xl">
            Coming soon&hellip;
          </h3>
          <p className="mt-2 text-center text-base text-pretty text-teal-100">
            We are just putting the finishing touches to the new Plankton Project Community &ndash;
            a place for those involved in the citizen science scheme to support each other.
            <br /> If you want to be part of the community, just add your email below.
          </p>
        </div>
        <Waitlist />
        <aside role="note" className="col-span-full mt-6 text-center text-sm text-white">
          By signing up, your email will <strong>only</strong> be used to notify you when the
          community is ready.
        </aside>
      </div>
    </ContainerStd>
  );
}
