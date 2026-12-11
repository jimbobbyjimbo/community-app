'use client';

import { Toast } from '@base-ui/react';
import { useLayoutEffect, useRef } from 'react';

export function useToastActions() {
  const toastMan = Toast.useToastManager();
  const ref = useRef(toastMan);

  useLayoutEffect(() => {
    ref.current = toastMan;
  });

  return ref;
}
