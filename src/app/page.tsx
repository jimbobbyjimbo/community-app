import Image from 'next/image';

import { Waitlist } from '@/components/auth/waitlist';
import { Footer } from '@/components/feed/footer';
import { ContainerStd } from '@/components/global/container';

export default function Home() {
  return (
    <div className="h-screen w-screen bg-linear-to-br from-teal-800 to-blue-950">
      <div className="flex h-dvh flex-col gap-2 p-2 text-zinc-100 md:p-6 lg:gap-4 lg:p-8">
        <div className="flex min-h-0 flex-1 gap-2 lg:gap-4">
          <ContainerStd className="flex h-full flex-col items-center justify-center">
            <div className="mx-auto w-full max-w-3xl space-y-2 rounded-lg border-2 border-white/60 bg-black/5 p-2 shadow-xl/50 sm:p-4 md:space-y-6 md:p-6">
              <div className="h-12 md:h-20">
                <div className="relative px-4">
                  <Image
                    src="/brand/ppc-white-txt-logo.svg"
                    alt="The Plankton Project Community"
                    height={80}
                    width={420}
                    loading="eager"
                    className="mx-auto"
                  />
                </div>
              </div>
              <div className="px-2 md:px-4">
                <h3 className="text-center text-3xl font-black text-yellow-400 sm:text-4xl lg:text-6xl">
                  Coming soon&hellip;
                </h3>
                <p className="mt-2 text-center text-sm text-pretty text-teal-100 sm:text-base">
                  We are just putting the finishing touches to the new Plankton Project Community
                  &ndash; a place for those involved in the citizen science scheme to support each
                  other. If you want to be part of the community, just add your email below.
                </p>
              </div>
              <Waitlist />
              <aside role="note" className="text-center text-sm text-white">
                By signing up, your email will <strong>only</strong> be used to notify you when the
                community is ready.
              </aside>
            </div>
          </ContainerStd>
        </div>
        <Footer />
      </div>
    </div>
  );
}
