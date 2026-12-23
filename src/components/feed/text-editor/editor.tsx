'use client';

import { $createHashtagNode } from '@lexical/hashtag';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { defineExtension } from 'lexical';
import { useMemo, useState, type ReactNode } from 'react';

import { MAX_ATTACHMENTS } from '@/lib/definitions/media';
import { $createMentionNode, EditorExtension } from '@/lib/editor/extensions';
import { searchTags, searchUsers } from '@/lib/editor/suggestions';
import { useLinkPreview } from '@/lib/hooks/editor-hooks';
import { useToastActions } from '@/lib/hooks/toast-hook';
import { useAttachments, type MediaCtx, type MediaKind } from '@/lib/hooks/use-attachments';
import type { Attachment } from '@/lib/hooks/use-attachments';

import { AttachmentList } from './attachment-list';
import { LinkCardLoading, LinkCardPreview } from './link-card';
import { FirstLinkPlugin, TypeaheadPlugin } from './plugins';
import { Uploads } from './uploads';
import { PersistentComposer } from './wrapper';

type EditorProps = {
  initialContent?: string;
  initialAttachments?: Attachment[];
  action: (ctx: { withLinkCard: boolean; media: MediaCtx }) => ReactNode;
};

export function Editor({ initialContent, initialAttachments, action }: EditorProps) {
  const [linkUrl, setLinkUrl] = useState<string | null>(null);
  const media = useAttachments(initialAttachments);
  const toast = useToastActions();

  function onAddFiles(files: File[], kind: MediaKind) {
    const message = media.addFiles(files, kind);
    if (message)
      toast.current.add({ type: 'error', title: 'Too many files', description: message });
  }

  const { fetching, preview, dismissed, dismiss } = useLinkPreview(linkUrl);

  const extension = useMemo(
    () =>
      initialContent
        ? defineExtension({
            name: '@plankton-community/draft-editor',
            dependencies: [EditorExtension],
            $initialEditorState: initialContent,
          })
        : EditorExtension,
    [initialContent],
  );

  return (
    <div className="w-full flex-1">
      <PersistentComposer extension={extension}>
        <div className="relative rounded-md focus-within:outline-2 focus-within:-outline-offset-1 focus-within:outline-indigo-400 sm:mx-0">
          <div className="relative">
            <ContentEditable
              className="block min-h-18 w-full resize-none bg-transparent px-3 py-1.5 text-sm focus:outline-none sm:min-h-20 sm:text-base xl:px-4 xl:py-2"
              aria-label="Share your thoughts"
              aria-placeholder="Share your thoughts…"
              placeholder={
                <div className="pointer-events-none absolute top-1.5 left-3 font-serif text-sm text-white/15 select-none sm:text-base/relaxed xl:top-2 xl:left-4">
                  Share your thoughts…
                </div>
              }
            />
          </div>

          <TypeaheadPlugin
            trigger="@"
            searchAction={searchUsers}
            createNodeAction={(o) => $createMentionNode(o.id, o.label)}
          />
          <TypeaheadPlugin
            trigger="#"
            searchAction={searchTags}
            createNodeAction={(o) => $createHashtagNode(`#${o.label}`)}
          />
          <FirstLinkPlugin onChangeAction={setLinkUrl} />

          {fetching && <LinkCardLoading />}
          {preview && !dismissed && <LinkCardPreview preview={preview} onDismissAction={dismiss} />}

          <div aria-hidden="true" className="py-2">
            <div className="py-px">
              <div className="h-6 sm:h-9" />
            </div>
          </div>

          <AttachmentList
            items={media.items}
            onRemoveAction={media.remove}
            onAltChangeAction={media.setAlt}
          />

          <div className="flex items-center justify-between py-2 pr-3 pl-3 sm:py-3">
            <Uploads
              onAddFilesAction={onAddFiles}
              disabled={media.items.length >= MAX_ATTACHMENTS}
            />
            <div className="flex shrink-0 items-center gap-x-2">
              {action({ withLinkCard: !!preview, media: media.ctx })}
            </div>
          </div>
        </div>
      </PersistentComposer>
    </div>
  );
}
