'use client';

import Image from 'next/image';
import Link from 'next/link';

import { ContainerStd } from '@/components/global/container';

import { MobileNav } from './mobile-nav';

export function Navbar() {
  return (
    <header className="fixed w-full flex-0 border-b border-white/30 bg-black/5 shadow-lg/20">
      <ContainerStd>
        <nav aria-label="Global" className="flex w-full items-center justify-start py-2 lg:py-4">
          <div className="flex flex-1 lg:flex-none">
            <Link
              href="/"
              className="focus-visible:outline-info-10-l dark:focus-visible:outline-info-11-d -m-1.5 p-1.5 focus-visible:outline-2"
            >
              <span className="sr-only">The Plankton Project Community</span>
              <Image
                alt=""
                width={64}
                height={64}
                src="/brand/ppc-logo.svg"
                loading="eager"
                className="h-10 w-auto"
              />
            </Link>
          </div>
          <MobileNav />
        </nav>
      </ContainerStd>
    </header>
  );
}
