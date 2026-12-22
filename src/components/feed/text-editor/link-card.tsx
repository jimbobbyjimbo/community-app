import Image from 'next/image';
import Link from 'next/link';

import { XMark } from '@/components/icons';
import type { LinkPreview } from '@/lib/types';
import { assetUrl } from '@/utils/images';
import type { OgMetadata } from '@/utils/metadata';

type LinkCardPreviewProps = {
  preview: OgMetadata;
  onDismissAction: (event: React.MouseEvent<HTMLButtonElement>) => void;
};

export function LinkCardLoading() {
  return (
    <div className="mx-auto mb-2">
      <div className="mx-2 flex flex-col rounded-md bg-white/5 p-4 lg:mx-4">
        <div className="flex items-center justify-center gap-x-2 md:gap-x-4">
          <p>Fetching a preview link...</p>
        </div>
      </div>
    </div>
  );
}

export function LinkCardPreview({ preview, onDismissAction }: LinkCardPreviewProps) {
  return (
    <div className="mx-2 flex flex-col rounded-md bg-white/5 p-4 lg:mx-4">
      <button onClick={onDismissAction} type="button" className="-my-2 self-end">
        <span className="sr-only">Dismiss link</span>
        <XMark className="size-4" ariaHidden />
      </button>
      <div className="flex items-center justify-center gap-x-2 md:gap-x-4">
        {preview.image && (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview.image} alt="" width={450} height={210} />
          </div>
        )}
        <div className="relative space-y-2">
          <h2 className="line-clamp-1 text-base font-bold sm:text-lg">{preview.title}</h2>
          <p className="line-clamp-2 text-sm">{preview.description}</p>
          <aside className="text-sm font-bold">{preview.siteName}</aside>
        </div>
      </div>
    </div>
  );
}

export function LinkCardPost({ preview }: { preview: LinkPreview }) {
  const ogImage = preview.imageKey ? assetUrl(preview.imageKey) : null;
  const width = preview.layout === 'compact' ? 112 : 240;
  return (
    <div className="flex flex-col rounded-md bg-zinc-100 p-4 dark:bg-black/30">
      <Link href={preview.url ?? '#'} target="_blank">
        <div>
          <div className="flex flex-col justify-center gap-2 sm:flex-row sm:items-center md:gap-4">
            {ogImage && (
              <div className="relative">
                <Image
                  src={ogImage}
                  alt=""
                  width={width}
                  height={112}
                  loading="lazy"
                  decoding="async"
                  style={{ height: '100%', width: 'auto' }}
                />
              </div>
            )}
            <div className="relative space-y-2">
              <h2 className="line-clamp-1 text-sm font-semibold text-zinc-900 sm:text-base dark:text-white">
                {preview.title}
              </h2>
              <p className="line-clamp-2 text-xs text-zinc-800 dark:text-zinc-200">
                {preview.description}
              </p>
              <aside className="text-xxs font-bold text-zinc-600 sm:text-xs dark:text-zinc-400">
                {preview.siteName}
              </aside>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
