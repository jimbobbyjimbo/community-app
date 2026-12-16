'use client';

import { $createHashtagNode } from '@lexical/hashtag';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { LexicalExtensionComposer } from '@lexical/react/LexicalExtensionComposer';

import { CommentButton } from '@/components/feed/text-editor/buttons';
import { TypeaheadPlugin } from '@/components/feed/text-editor/plugins';
import { TooltipPopover } from '@/components/global/tooltip';
import { CommentLines, Paperclip } from '@/components/icons';
import { $createMentionNode } from '@/data/feed/mentions';
import { EditorExtension } from '@/lib/editor/extensions';
import { searchTags, searchUsers } from '@/lib/editor/suggestions';

export function CommentIcon({
  openEditorAction,
}: {
  openEditorAction: (event: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <div className="relative">
      <TooltipPopover text="Comments">
        <button
          type="button"
          onClick={openEditorAction}
          aria-label="Comments"
          className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-500 transition-colors duration-200 ease-in-out hover:bg-zinc-100 hover:text-zinc-600 dark:border-zinc-900 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-950 dark:hover:text-white"
        >
          <CommentLines className="size-6" />
        </button>
      </TooltipPopover>
    </div>
  );
}

export function CommentEditor({ postId, ref }: { postId: string; ref: React.Ref<HTMLDivElement> }) {
  return (
    <div className="min-w-0 flex-1" ref={ref}>
      <LexicalExtensionComposer extension={EditorExtension} contentEditable={null}>
        <div className="relative rounded-md outline-1 -outline-offset-1 outline-zinc-200 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-500 dark:outline-zinc-800 dark:focus-within:outline-indigo-400">
          <div className="relative">
            <ContentEditable
              className="block min-h-12 w-full resize-none bg-transparent px-2 py-1.5 text-sm focus:outline-none sm:text-base xl:px-4 xl:py-2"
              aria-label="Reply"
              aria-placeholder="Reply or comment…"
              placeholder={
                <div className="pointer-events-none absolute top-1.5 left-2 font-serif text-sm/6 text-zinc-500 select-none sm:text-base/relaxed xl:top-2 xl:left-4">
                  Reply or comment…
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

          <div aria-hidden="true" className="py-2">
            {/* Matches height of button in toolbar (1px border + 36px content height) */}
            <div className="py-px">
              <div className="h-9" />
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 flex justify-between py-2 pr-2 pl-3">
            <div className="flex items-center">
              <button
                type="button"
                className="-m-1 flex size-4 items-center justify-center rounded-full text-zinc-600 focus-within:outline-2 focus-within:outline-indigo-500 hover:text-zinc-900 sm:size-10 md:size-6 dark:text-zinc-300 dark:hover:text-white"
              >
                <Paperclip aria-hidden="true" className="size-4 md:size-6" />
                <span className="sr-only">Attach a file</span>
              </button>
            </div>
            <div className="flex shrink-0 items-center gap-x-4">
              <CommentButton postId={postId} />
            </div>
          </div>
        </div>
      </LexicalExtensionComposer>
    </div>
  );
}
