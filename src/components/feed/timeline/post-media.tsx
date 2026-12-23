import { Document } from '@/components/icons';
import type { FeedPost } from '@/data/feed/posts';
import { EXTENSIONS } from '@/utils/files';
import { assetUrl } from '@/utils/images';

import { ImageGallery } from './image-gallery';

type Media = FeedPost['media'][number];

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export function PostMedia({ media }: { media: Media[] }) {
  if (!media.length) return null;

  const images = media.filter((m) => m.kind === 'image');
  const videos = media.filter((m) => m.kind === 'video');
  const documents = media.filter((m) => m.kind === 'document');

  return (
    <div className="space-y-2">
      {images.length > 0 && (
        <ImageGallery
          images={images.map((m) => ({
            id: m.id,
            full: assetUrl(m.s3Key) ?? '',
            thumb: assetUrl(m.thumbKey) ?? assetUrl(m.s3Key) ?? '',
            alt: m.altText ?? '',
            width: m.width ?? 1600,
            height: m.height ?? 1200,
          }))}
        />
      )}

      {videos.map((v) => {
        const src = assetUrl(v.s3Key) ?? '';
        return (
          <video
            key={v.id}
            controls
            playsInline
            preload="none" // nothing downloads until someone presses play
            poster={assetUrl(v.thumbKey) ?? undefined}
            aria-label={v.altText || v.filename}
            style={{ aspectRatio: v.width && v.height ? `${v.width} / ${v.height}` : '16 / 9' }}
            className="max-h-[70vh] w-full rounded-md bg-black object-contain"
          >
            <source src={src} type={v.mimeType} />
            Your browser can’t play this video. <a href={src}>Download it</a> instead.
          </video>
        );
      })}

      {documents.length > 0 && (
        <ul className="space-y-1.5">
          {documents.map((d) => (
            <li key={d.id}>
              <a
                href={assetUrl(d.s3Key) ?? '#'}
                className="flex items-center gap-3 rounded-md bg-black/30 px-3 py-2 text-white/80 transition-colors duration-200 hover:bg-black/50 hover:text-white"
              >
                <Document ariaHidden className="size-6 shrink-0" />
                <span className="min-w-0 flex-1 truncate text-sm">{d.filename}</span>
                <span className="text-xxs shrink-0 text-white/50 uppercase">
                  {EXTENSIONS[d.mimeType]} · {formatSize(d.sizeBytes)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
