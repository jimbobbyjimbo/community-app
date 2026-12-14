import cx from 'classix';
import type { ReactNode } from 'react';

import { ColourGradient, type Colour } from '@/utils/colours';

export function Theme({ colour, children }: { colour: Colour; children: ReactNode }) {
  const gradient = ColourGradient(colour);
  return (
    <div className={cx('h-screen w-screen overflow-hidden bg-linear-to-br', gradient)}>
      {children}
    </div>
  );
}
