import Image from 'next/image';
import Link from 'next/link';

import { MediumCard } from '@/components/feed/main/cards';
import type { LinkPreview } from '@/lib/types';
import { assetUrl } from '@/utils/images';
import type { OgMetadata } from '@/utils/metadata';

type LinkCardPreviewProps = {
  preview: OgMetadata;
  onDismissAction: (event: React.MouseEvent<HTMLButtonElement>) => void;
};

export function LinkCardPreview({ preview, onDismissAction }: LinkCardPreviewProps) {
  return (
    <div className="mx-auto mb-2 max-w-3xl">
      <MediumCard>
        <button onClick={onDismissAction} type="button">
          X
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
      </MediumCard>
    </div>
  );
}

export function LinkCardPost({ preview }: { preview: LinkPreview }) {
  const ogImage = assetUrl(preview.imageKey);
  const width = preview.layout === 'compact' ? 112 : 240;
  return (
    <div className="mx-auto mb-2 max-w-3xl">
      <Link href={preview.url ?? '#'} target="_blank">
        <MediumCard>
          <div className="flex flex-col justify-center gap-2 sm:flex-row sm:items-center md:gap-4">
            {ogImage && (
              <div className="relative">
                <Image src={ogImage} alt="" width={width} height={112} />
              </div>
            )}
            <div className="relative space-y-2">
              <h2 className="line-clamp-1 text-sm font-semibold sm:text-base">{preview.title}</h2>
              <p className="line-clamp-2 text-xs">{preview.description}</p>
              <aside className="text-xxs font-bold text-zinc-600 sm:text-xs dark:text-zinc-400">
                {preview.siteName}
              </aside>
            </div>
          </div>
        </MediumCard>
      </Link>
    </div>
  );
}
