'use client';

import cx from 'classix';

import { Document, Spinner, XMark } from '@/components/icons';
import type { Attachment } from '@/lib/hooks/use-attachments';

export function AttachmentList({
  items,
  onRemoveAction,
  onAltChangeAction,
}: {
  items: Attachment[];
  onRemoveAction: (localId: string) => void;
  onAltChangeAction: (localId: string, alt: string) => void;
}) {
  if (!items.length) return null;

  return (
    <ul className="grid grid-cols-2 gap-2 px-3 pb-2 sm:grid-cols-4 xl:px-4">
      {items.map((a) => (
        <li key={a.localId} className="space-y-1">
          <div
            className={cx(
              'relative aspect-square overflow-hidden rounded-md border bg-black/30',
              a.status === 'error' ? 'border-red-400' : 'border-white/30',
            )}
          >
            {a.previewUrl ? (
              // A local blob: URL, so next/image can't optimise it
              <img src={a.previewUrl} alt="" className="size-full object-cover" />
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-1 p-2 text-center text-white/70">
                <Document ariaHidden className="size-12" />
                <span className="text-xxs line-clamp-2 break-all">{a.filename}</span>
              </div>
            )}

            {a.kind === 'video' && (
              <span className="text-xxs absolute bottom-1 left-1 rounded bg-black/60 px-1 text-white">
                Video
              </span>
            )}

            {a.status === 'uploading' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50">
                <Spinner ariaHidden className="size-5 text-white" />
                <div
                  role="progressbar"
                  aria-label={`Uploading ${a.filename}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(a.progress * 100)}
                  className="h-1 w-3/4 overflow-hidden rounded bg-white/20"
                >
                  <div
                    className="h-full bg-white transition-[width]"
                    style={{ width: `${a.progress * 100}%` }}
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => onRemoveAction(a.localId)}
              className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <span className="sr-only">Remove {a.filename}</span>
              <XMark ariaHidden className="size-3" />
            </button>
          </div>

          {a.status === 'error' && (
            <p role="alert" className="text-xxs text-red-300">
              {a.error}
            </p>
          )}

          {a.kind === 'image' && a.status !== 'error' && (
            <input
              type="text"
              value={a.altText}
              maxLength={300}
              onChange={(e) => onAltChangeAction(a.localId, e.target.value)}
              placeholder="Describe this image"
              aria-label={`Description of ${a.filename}`}
              className="text-xxs w-full rounded border border-white/20 bg-black/20 px-1.5 py-0.5 text-white placeholder:text-white/40"
            />
          )}
        </li>
      ))}
    </ul>
  );
}
