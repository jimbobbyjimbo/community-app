'use client';

import { $createHashtagNode } from '@lexical/hashtag';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { LexicalExtensionComposer } from '@lexical/react/LexicalExtensionComposer';
import { defineExtension } from 'lexical';
import { useMemo, useState, type ReactNode } from 'react';

import { $createMentionNode, EditorExtension } from '@/lib/editor/extensions';
import { searchTags, searchUsers } from '@/lib/editor/suggestions';
import { useLinkPreview } from '@/lib/hooks/editor-hooks';

import { LinkCardPreview } from './link-card';
import { FirstLinkPlugin, TypeaheadPlugin } from './plugins';
import { Uploads } from './uploads';

type EditorProps = {
  initialContent?: string;
  action: (ctx: { withLinkCard: boolean }) => ReactNode;
};

export function Editor({ initialContent, action }: EditorProps) {
  const [linkUrl, setLinkUrl] = useState<string | null>(null);
  const { preview, dismissed, dismiss } = useLinkPreview(linkUrl);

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
    <div className="-mt-2 mb-1 w-full flex-1 sm:mb-6">
      <LexicalExtensionComposer extension={extension} contentEditable={null}>
        <div className="relative rounded-lg bg-zinc-50 outline-1 -outline-offset-1 outline-blue-100 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-500 sm:mx-0 sm:shadow-xl/10 dark:bg-zinc-950 dark:shadow-none dark:outline-zinc-600 dark:focus-within:outline-indigo-400">
          <div className="relative">
            <ContentEditable
              className="block min-h-18 w-full resize-none bg-transparent px-3 py-1.5 text-sm focus:outline-none sm:min-h-20 sm:text-base xl:px-4 xl:py-2"
              aria-label="Share your thoughts"
              aria-placeholder="Share your thoughts…"
              placeholder={
                <div className="pointer-events-none absolute top-2 left-3 font-serif text-sm text-zinc-500 select-none sm:text-base/relaxed xl:top-3 xl:left-4">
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

          {preview && !dismissed && <LinkCardPreview preview={preview} onDismissAction={dismiss} />}

          <div aria-hidden="true" className="py-2">
            <div className="py-px">
              <div className="h-6 sm:h-9" />
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between py-2 pr-3 pl-3 sm:py-3">
            <div className="flex items-center gap-x-4">
              <Uploads />
            </div>
            <div className="flex shrink-0 items-center gap-x-2">
              {action({ withLinkCard: !!preview })}
            </div>
          </div>
        </div>
      </LexicalExtensionComposer>
    </div>
  );
}
