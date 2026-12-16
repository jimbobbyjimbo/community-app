import { getYear } from 'date-fns';

async function getThisYear() {
  'use cache';
  return getYear(new Date());
}

export async function Footer() {
  const year = await getThisYear();
  return (
    <div className="shrink-0 items-center justify-between">
      <p className="text-xs/6 text-zinc-100">
        &copy; {`${year} The Plankton Project. All rights reserved.`}
      </p>
    </div>
  );
}
