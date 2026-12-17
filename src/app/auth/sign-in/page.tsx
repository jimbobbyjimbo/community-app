import Image from 'next/image';
import Link from 'next/link';

import { SignInForm } from '@/components/auth/sign-in';
import { ContainerStd } from '@/components/global/container';

export default function SignInPage() {
  return (
    <ContainerStd className="flex h-full flex-col items-center justify-center overflow-y-auto">
      <div className="mx-auto w-full max-w-xl space-y-6 rounded-lg border-2 border-white/60 bg-black/5 p-4 shadow-xl/50 md:p-6 lg:space-y-8 lg:p-12">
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
        <SignInForm />
        <p className="text-sm">
          Not a member?{' '}
          <Link href="/" className="font-medium text-yellow-300 hover:text-yellow-400">
            Join
          </Link>{' '}
          the waitlist.
        </p>
      </div>
    </ContainerStd>
  );
}
