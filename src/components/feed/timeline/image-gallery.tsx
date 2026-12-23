'use client';

import { Dialog } from '@base-ui/react';
import cx from 'classix';
import Image from 'next/image';
import { useState } from 'react';

import { AngleLeft, XMark } from '@/components/icons';

export type GalleryImage = {
  id: string;
  full: string;
  thumb: string;
  alt: string;
  width: number;
  height: number;
};

const GRID = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-2 grid-rows-2',
  4: 'grid-cols-2 grid-rows-2',
} as const;

export function ImageGallery({ images }: { images: GalleryImage[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const count = images.length;
  const current = index === null ? null : images[index];
  const step = (by: number) => setIndex((i) => (i === null ? null : (i + by + count) % count));

  return (
    <>
      <div
        className={cx(
          'grid gap-1 overflow-hidden rounded-md',
          GRID[Math.min(count, 4) as keyof typeof GRID],
          count > 1 && 'aspect-4/3',
        )}
      >
        {images.map((img, i) => (
          <button
            key={img.id}
            type="button"
            onClick={() => setIndex(i)}
            className={cx(
              'relative overflow-hidden bg-black/30 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-400',
              count === 3 && i === 0 && 'row-span-2',
            )}
            style={
              count === 1
                ? { aspectRatio: `${img.width} / ${img.height}`, maxHeight: '70vh' }
                : undefined
            }
          >
            <span className="sr-only">
              Open image {i + 1} of {count}
            </span>
            <Image
              src={count === 1 ? img.full : img.thumb} // one image gets the full size
              alt={img.alt}
              fill
              unoptimized
              className={count === 1 ? 'object-contain' : 'object-cover'}
            />
          </button>
        ))}
      </div>

      <Dialog.Root open={index !== null} onOpenChange={(open) => !open && setIndex(null)}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/90 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <Dialog.Popup
            className="fixed inset-0 z-50 flex items-center justify-center p-4 outline-none"
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') step(1);
              if (e.key === 'ArrowLeft') step(-1);
            }}
          >
            <Dialog.Title className="sr-only">
              Image {(index ?? 0) + 1} of {count}
            </Dialog.Title>

            {current && (
              <figure className="flex max-h-full flex-col items-center gap-2">
                <Image
                  src={current.full}
                  alt={current.alt}
                  width={current.width}
                  height={current.height}
                  unoptimized
                  className="max-h-[85vh] w-auto max-w-full object-contain"
                />
                {current.alt && (
                  <figcaption className="max-w-prose text-center text-sm text-white/80">
                    {current.alt}
                  </figcaption>
                )}
              </figure>
            )}

            <Dialog.Close className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
              <span className="sr-only">Close</span>
              <XMark ariaHidden className="size-4" />
            </Dialog.Close>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  className="absolute top-1/2 left-2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
                >
                  <span className="sr-only">Previous image</span>
                  <AngleLeft ariaHidden className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
                >
                  <span className="sr-only">Next image</span>
                  <AngleLeft ariaHidden className="size-4 rotate-180" />
                </button>
              </>
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
