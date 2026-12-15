import cx from 'classix';
import type { ReactNode } from 'react';

import { ColourGradient, type Colour } from '@/utils/colours';

export function Theme({ colour, children }: { colour: Colour; children: ReactNode }) {
  const gradient = ColourGradient(colour);
  return <div className={cx('inset-0 bg-linear-to-br', gradient)}>{children}</div>;
}
