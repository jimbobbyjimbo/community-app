'use client';

import cx from 'classix';

import { usePrefs } from '@/lib/providers/user-provider';
import { COLOURS } from '@/utils/colours';

export function ColourChart() {
  const { set, colourScheme } = usePrefs();

  return (
    <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
      {COLOURS.map((colour) =>
        colour.value === 'white' ? null : (
          <button
            key={colour.value}
            aria-labelledby="colour-id"
            onClick={() => set('colourScheme', colour.value)}
            className={cx(
              'aspect-square border bg-transparent text-sm/6 transition-colors duration-200 ease-out',
              colourScheme === colour.value
                ? 'border-white/60 font-medium'
                : 'border-white/15 font-light hover:border-white/60 hover:bg-black/15',
            )}
          >
            <div className="flex flex-col items-center justify-center gap-y-1">
              <div
                className={cx('size-16 rounded-full bg-linear-to-br lg:size-12', colour.gradient)}
              />
              <span id="colour-id">{colour.name}</span>
            </div>
          </button>
        ),
      )}
    </div>
  );
}
