'use client';

import { Popover } from '@base-ui/react/popover';
import { useRef } from 'react';

import { Document, ImageIcon, MovieCamera, Paperclip } from '@/components/icons';
import type { MediaKind } from '@/lib/hooks/use-attachments';
import { FILE_MIME_TYPES, IMAGE_MIME_TYPES, VIDEO_MIME_TYPES } from '@/utils/files';

const acceptTypes = FILE_MIME_TYPES;

export function Uploads({
  onAddFilesAction,
  disabled,
}: {
  onAddFilesAction: (files: File[], kind: MediaKind) => void;
  disabled: boolean;
}) {
  const docRef = useRef<HTMLInputElement | null>(null);
  const imgRef = useRef<HTMLInputElement | null>(null);
  const vidRef = useRef<HTMLInputElement | null>(null);

  const pick = (kind: MediaKind) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length) onAddFilesAction(files, kind);
  };

  return (
    <Popover.Root>
      <Popover.Trigger
        disabled={disabled}
        className="flex size-4 items-center justify-center rounded-full text-white/60 focus-within:outline-2 focus-within:outline-indigo-500 hover:text-white disabled:opacity-40 md:size-8"
      >
        <Paperclip aria-hidden="true" className="size-4 md:size-6" />
        <span className="sr-only">Attach a file</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="right" sideOffset={3}>
          <Popover.Popup className="relative rounded-sm border border-white/80 bg-white/15 px-1.5 py-1 text-white/80 shadow-md transition-all duration-150 ease-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 dark:shadow-none">
            <div className="flex items-center justify-center gap-x-4">
              <button
                type="button"
                onClick={() => docRef.current?.click()}
                className="flex size-8 items-center justify-center rounded-md bg-transparent transition-colors duration-200 ease-out hover:bg-white/15 dark:hover:bg-black/15"
              >
                <Document ariaHidden className="size-6" />
              </button>
              <button
                type="button"
                onClick={() => imgRef.current?.click()}
                className="flex size-8 items-center justify-center rounded-md bg-transparent transition-colors duration-200 ease-out hover:bg-white/15 dark:hover:bg-black/15"
              >
                <ImageIcon ariaHidden className="size-6" />
              </button>
              <button
                type="button"
                onClick={() => vidRef.current?.click()}
                className="flex size-8 items-center justify-center rounded-md bg-transparent transition-colors duration-200 ease-out hover:bg-white/15 dark:hover:bg-black/15"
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
        accept={FILE_MIME_TYPES.join(',')}
        onChange={pick('document')}
        className="hidden"
      />
      <input
        id="image"
        type="file"
        ref={imgRef}
        accept={IMAGE_MIME_TYPES.join(',')}
        onChange={pick('image')}
        multiple
        className="hidden"
      />
      <input
        id="video"
        type="file"
        ref={vidRef}
        accept={VIDEO_MIME_TYPES.join(',')}
        onChange={pick('video')}
        className="hidden"
      />
    </Popover.Root>
  );
}
