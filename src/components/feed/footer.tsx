import { getYear } from 'date-fns';

async function getThisYear() {
  'use cache';
  return getYear(new Date());
}

export async function Footer() {
  const year = await getThisYear();
  return (
    <div className="flex shrink-0 flex-col items-center justify-between gap-2 sm:flex-row">
      <p className="text-xs text-pretty text-zinc-100">
        &copy; {`${year} The Plankton Project. All rights reserved.`}
      </p>
      <p className="text-xs text-pretty text-zinc-100">Made with ❤️ in Norfolk, UK.</p>
    </div>
  );
}
