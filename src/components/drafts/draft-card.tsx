'use client';

import { PostDraftButton, UpdateButton } from '@/components/feed/text-editor/buttons';
import { Editor } from '@/components/feed/text-editor/editor';
import type { DraftPost } from '@/data/feed/posts';
import { setDatePosted } from '@/lib/helpers/dates';

export function DraftCard({ post }: { post: DraftPost }) {
  const postDate = setDatePosted(post.updatedAt ? post.updatedAt : post.createdAt);
  return (
    <div className="relative space-y-2 rounded-md bg-black/30 p-4 lg:space-y-4">
      <p className="text-xxs font-light text-white/60 sm:text-xs">
        <span className="font-medium">Last saved: </span>
        {postDate}
      </p>

      <Editor
        initialContent={JSON.stringify(post.content)}
        action={({ withLinkCard }) => (
          <>
            <UpdateButton postId={post.id} withLinkCard={withLinkCard} />
            <PostDraftButton postId={post.id} withLinkCard={withLinkCard} />
          </>
        )}
      />
    </div>
  );
}
