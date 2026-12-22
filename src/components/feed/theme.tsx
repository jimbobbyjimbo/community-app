'use client';

import cx from 'classix';
import type { ReactNode } from 'react';

import { usePrefs } from '@/lib/providers/user-provider';
import { getColour } from '@/utils/colours';

export function Theme({ children }: { children: ReactNode }) {
  const { colourScheme } = usePrefs();
  const { gradient } = getColour(colourScheme);
  return <div className={cx('inset-0 bg-linear-to-br', gradient)}>{children}</div>;
}
