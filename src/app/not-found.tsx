import Image from 'next/image';
import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="relative isolate h-screen overflow-hidden">
      <Image
        alt=""
        src="/404.webp"
        fill
        className="absolute inset-0 -z-10 size-full object-cover object-top"
      />
      <div className="flex h-full flex-col items-center justify-center">
        <div className="mx-auto h-full w-full max-w-3xl px-2 py-8 md:px-4 lg:px-6 lg:py-16 xl:px-8">
          <div className="flex h-full flex-col items-center justify-between">
            <div>
              <p className="sr-only">404</p>
              <h1 className="font-headline mt-4 text-center text-5xl font-black tracking-tight text-balance text-white sm:text-8xl">
                Page not found
              </h1>
            </div>
            <div className="flex flex-col items-center gap-y-2">
              <p className="mt-6 text-center text-lg font-medium text-pretty text-white/60 sm:text-2xl/8">
                Sorry, we couldn’t find the page you’re looking for.
              </p>

              <Link href="/feed" className="text-sm/7 font-semibold text-white hover:text-white/90">
                <span aria-hidden="true">&larr;</span> Back to home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
