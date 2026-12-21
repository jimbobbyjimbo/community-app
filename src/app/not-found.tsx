import Image from 'next/image';
import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="relative isolate h-screen">
      <Image
        alt=""
        src="/404.webp"
        fill
        className="absolute inset-0 -z-10 size-full object-cover object-top"
      />
      <div className="mx-auto max-w-7xl px-6 py-32 text-center sm:py-40 lg:px-8">
        <p className="sr-only">404</p>
        <h1 className="font-headline mt-4 text-5xl font-black tracking-tight text-balance text-white sm:text-8xl">
          Page not found
        </h1>
        <p className="mt-6 text-lg font-medium text-pretty text-white/60 sm:text-2xl/8">
          Sorry, we couldn’t find the page you’re looking for.
        </p>
        <div className="mt-10 flex justify-center">
          <Link href="/feed" className="text-sm/7 font-semibold text-white hover:text-white/90">
            <span aria-hidden="true">&larr;</span> Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
