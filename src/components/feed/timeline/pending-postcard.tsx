import type { SerializedEditorState } from 'lexical';
import Image from 'next/image';

import { PostContent } from './content';
import type { PostAuthor } from './optimistic-posts';

export function PendingPostcard({
  author,
  content,
}: {
  author: PostAuthor;
  content: SerializedEditorState;
}) {
  return (
    <div className="relative space-y-2 rounded-md bg-zinc-50 px-4 py-2 opacity-70 lg:space-y-6 dark:bg-black/60">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-x-1.5 sm:gap-x-2">
          <div className="relative size-6 overflow-hidden rounded-full border-2 border-zinc-400 bg-white sm:size-8 dark:border-zinc-600">
            <Image
              src={author.avatarSrc ?? '/default-avatar.png'}
              alt=""
              width={32}
              height={32}
              unoptimized
            />
          </div>
          <p className="text-xs font-semibold text-teal-600 sm:text-sm/6 dark:text-teal-400">
            @{author.username}
          </p>
        </div>
        <p className="text-xxs font-light text-zinc-600 sm:text-xs dark:text-zinc-400">Posting…</p>
      </div>
      <PostContent content={content} />
    </div>
  );
}
