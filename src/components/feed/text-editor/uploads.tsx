'use client';

import { Popover } from '@base-ui/react/popover';
import { useRef } from 'react';

import { Document, ImageIcon, MovieCamera, Paperclip } from '@/components/icons';
import { FILE_MIME_TYPES, IMAGE_MIME_TYPES, VIDEO_MIME_TYPES } from '@/utils/files';

const acceptTypes = FILE_MIME_TYPES;

export function Uploads() {
  const docRef = useRef<HTMLInputElement | null>(null);
  const imgRef = useRef<HTMLInputElement | null>(null);
  const vidRef = useRef<HTMLInputElement | null>(null);

  return (
    <Popover.Root>
      <Popover.Trigger className="-m-1 flex size-4 items-center justify-center rounded-full text-zinc-600 focus-within:outline-2 focus-within:outline-indigo-500 hover:text-zinc-900 md:size-8 dark:text-zinc-300 dark:hover:text-white">
        <Paperclip aria-hidden="true" className="size-4 md:size-6" />
        <span className="sr-only">Attach a file</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="top" sideOffset={-3}>
          <Popover.Popup className="relative rounded-sm border border-white bg-white p-2 shadow-md transition-all duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 dark:border-zinc-700 dark:bg-zinc-800 dark:shadow-none">
            <div className="flex items-center justify-center gap-x-4">
              <button
                type="button"
                onClick={() => docRef.current?.click()}
                className="flex size-8 items-center justify-center rounded-md bg-transparent transition-colors duration-200 ease-in-out hover:bg-zinc-100 dark:hover:bg-black/15"
              >
                <Document ariaHidden className="size-6" />
              </button>
              <button
                type="button"
                onClick={() => imgRef.current?.click()}
                className="flex size-8 items-center justify-center rounded-md bg-transparent transition-colors duration-200 ease-in-out hover:bg-zinc-100 dark:hover:bg-black/15"
              >
                <ImageIcon ariaHidden className="size-6" />
              </button>
              <button
                type="button"
                onClick={() => vidRef.current?.click()}
                className="flex size-8 items-center justify-center rounded-md bg-transparent transition-colors duration-200 ease-in-out hover:bg-zinc-100 dark:hover:bg-black/15"
              >
                <MovieCamera ariaHidden className="size-6" />
              </button>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
      <input
        id="document"
        type="file"
        ref={docRef}
        accept={acceptTypes.join(',')}
        className="hidden"
      />
      <input
        id="image"
        type="file"
        ref={imgRef}
        accept={IMAGE_MIME_TYPES.join(',')}
        className="hidden"
      />
      <input
        id="video"
        type="file"
        ref={vidRef}
        accept={VIDEO_MIME_TYPES.join(',')}
        className="hidden"
      />
    </Popover.Root>
  );
}
