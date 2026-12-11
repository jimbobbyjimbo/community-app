import Image from 'next/image';

import { Waitlist } from '@/components/auth/waitlist';

export default function Home() {
  return (
    <div className="relative h-screen bg-linear-to-br from-teal-800 to-blue-950">
      <main className="max-w-8xl mx-auto flex h-full w-full flex-auto flex-col items-center overflow-y-auto sm:justify-center sm:px-6 lg:px-8 xl:px-12">
        <div className="mx-auto w-full max-w-3xl space-y-6 rounded-lg border-2 border-white/30 bg-black/5 p-4 shadow-xl/50 md:p-6 lg:space-y-8 lg:p-12">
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
              <h1 className="font-headline text-lg font-bold text-white sm:text-2xl md:text-3xl lg:text-4xl">
                The Plankton Project
              </h1>
              <h2 className="font-headline text-4xl font-black text-sky-400 md:text-6xl">
                Community
              </h2>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-yellow-400 sm:text-4xl">Coming soon</h3>
            <p className="mt-2 text-sm text-pretty text-teal-100 xl:text-base">
              We are just putting the finishing touches to the new Plankton Project Community
              &ndash; a place for those involved in the citizen science scheme to support each
              other. If you want to be part of the community, just add your email below.
            </p>
          </div>
          <Waitlist />
          <aside role="note" className="col-span-full mt-6 text-sm text-white">
            By signing up, your email will <strong>only</strong> be used to notify you when the
            community is ready.
          </aside>
        </div>
      </main>
    </div>
  );
}
