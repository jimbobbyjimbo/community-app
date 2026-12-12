'use client';

import { Dialog } from '@base-ui/react';
import { useState } from 'react';

import { Bars } from '@/components/icons';

export function MobileNav() {
  const [open, setOpen] = useState<boolean>(false);

  return (
    <div className="flex lg:hidden">
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5">
          <span className="sr-only">Open main menu</span>
          <Bars aria-hidden="true" className="size-6 text-white" />
        </Dialog.Trigger>
      </Dialog.Root>
    </div>
  );
}
