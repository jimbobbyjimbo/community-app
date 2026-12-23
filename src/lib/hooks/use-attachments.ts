'use client';

import { useEffect, useRef, useState } from 'react';

import { confirmUpload, removeUpload, requestUpload } from '@/actions/auth/media';
import { MAX_ATTACHMENTS, MAX_BYTES } from '@/lib/definitions/media';
import { makePoster } from '@/lib/helpers/video-poster';
import { FILE_MIME_TYPES, IMAGE_MIME_TYPES, VIDEO_MIME_TYPES } from '@/utils/files';

export type MediaKind = 'image' | 'video' | 'document';

export type Attachment = {
  localId: string; // exists before the server gives us an id
  id: string | null;
  kind: MediaKind;
  filename: string;
  previewUrl: string | null;
  progress: number; // 0–1
  status: 'uploading' | 'ready' | 'error';
  error?: string;
  altText: string;
};

/** What the Post and Save buttons receive. */
export type MediaCtx = {
  items: { id: string; altText: string }[];
  busy: boolean;
  reset: () => void;
};

const ALLOWED: Record<MediaKind, readonly string[]> = {
  image: IMAGE_MIME_TYPES,
  video: VIDEO_MIME_TYPES,
  document: FILE_MIME_TYPES,
};
const mb = (bytes: number) => `${Math.round(bytes / 1024 / 1024)}MB`;

type Target = { url: string; fields: Record<string, string> };

function postWithProgress(
  target: Target,
  body: Blob,
  onProgress: (p: number) => void,
  signal: AbortSignal,
) {
  return new Promise<void>((resolve, reject) => {
    const form = new FormData();
    for (const [k, v] of Object.entries(target.fields)) form.append(k, v);
    form.append('file', body); // must come after the policy fields

    const xhr = new XMLHttpRequest(); // fetch() can't report upload progress
    xhr.open('POST', target.url);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () =>
      xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`));
    xhr.onerror = () => reject(new Error('Network error'));
    xhr.onabort = () => reject(new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', () => xhr.abort());
    xhr.send(form);
  });
}

export function useAttachments(initial: Attachment[] = []) {
  const [items, setItems] = useState<Attachment[]>(initial);
  const controllers = useRef(new Map<string, AbortController>());
  const objectUrls = useRef(new Set<string>());

  useEffect(() => {
    const live = controllers.current;
    const urls = objectUrls.current;
    return () => {
      live.forEach((c) => c.abort());
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const patch = (localId: string, change: Partial<Attachment>) =>
    setItems((list) => list.map((a) => (a.localId === localId ? { ...a, ...change } : a)));

  const previewOf = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    objectUrls.current.add(url);
    return url;
  };

  async function uploadOne(file: File, kind: MediaKind, localId: string) {
    const controller = new AbortController();
    controllers.current.set(localId, controller);
    try {
      const poster = kind === 'video' ? await makePoster(file) : null;
      if (poster) patch(localId, { previewUrl: previewOf(poster.blob) });

      const req = await requestUpload({
        kind,
        mimeType: file.type,
        sizeBytes: file.size,
        filename: file.name,
        ...(kind === 'video' && { posterType: poster?.blob.type }),
      });
      if (!req.ok) return patch(localId, { status: 'error', error: req.error });
      patch(localId, { id: req.id });

      await postWithProgress(
        req.upload,
        file,
        (p) => patch(localId, { progress: p }),
        controller.signal,
      );
      if (req.poster && poster) {
        await postWithProgress(req.poster, poster.blob, () => {}, controller.signal).catch(
          () => {},
        ); // optional
      }

      const res = await confirmUpload({
        id: req.id,
        ...(poster && {
          video: { width: poster.width, height: poster.height, durationSec: poster.durationSec },
        }),
      });
      patch(
        localId,
        res.ok ? { status: 'ready', progress: 1 } : { status: 'error', error: res.error, id: null },
      );
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        patch(localId, { status: 'error', error: 'Upload failed. Please try again.' });
      }
    } finally {
      controllers.current.delete(localId);
    }
  }

  /** Returns a message if some files were left out. */
  function addFiles(files: File[], kind: MediaKind): string | null {
    const room = Math.max(0, MAX_ATTACHMENTS - items.length);
    const accepted = files.slice(0, room);
    const added: Attachment[] = [];

    for (const file of accepted) {
      const localId = crypto.randomUUID();
      const error = !ALLOWED[kind].includes(file.type)
        ? `That ${kind} type isn't supported.`
        : file.size > MAX_BYTES[kind]
          ? `${file.name} is over ${mb(MAX_BYTES[kind])}.`
          : undefined;

      added.push({
        localId,
        id: null,
        kind,
        filename: file.name,
        altText: '',
        progress: 0,
        previewUrl: kind === 'image' && !error ? previewOf(file) : null,
        status: error ? 'error' : 'uploading',
        error,
      });
      if (!error) void uploadOne(file, kind, localId); // uploadOne catches its own errors
    }

    setItems((list) => [...list, ...added]);
    return files.length > accepted.length
      ? `You can attach up to ${MAX_ATTACHMENTS} files to a post.`
      : null;
  }

  function remove(localId: string) {
    const item = items.find((a) => a.localId === localId);
    controllers.current.get(localId)?.abort();
    if (item?.id) void removeUpload(item.id);
    if (item?.previewUrl) {
      URL.revokeObjectURL(item.previewUrl);
      objectUrls.current.delete(item.previewUrl);
    }
    setItems((list) => list.filter((a) => a.localId !== localId));
  }

  /** After a successful post: clear the list but keep the files (they belong to the post now). */
  function reset() {
    objectUrls.current.forEach((u) => URL.revokeObjectURL(u));
    objectUrls.current.clear();
    setItems([]);
  }

  const setAlt = (localId: string, altText: string) => patch(localId, { altText });

  const ctx: MediaCtx = {
    items: items
      .filter((a) => a.status === 'ready' && a.id)
      .map((a) => ({ id: a.id!, altText: a.altText.trim() })),
    busy: items.some((a) => a.status === 'uploading'),
    reset,
  };

  return { items, addFiles, remove, setAlt, ctx };
}
