'use client';

import { getEmojiByUnified } from 'emoji-picker-react/data';
import { startTransition, useEffect, useOptimistic, useRef, useState } from 'react';

import { addPostReaction } from '@/actions/auth/reactions';
import type { ReactionSummary } from '@/data/feed/reactions';
import { useToastActions } from '@/lib/hooks/toast-hook';

import { CommentEditor, CommentIcon } from './comments/comment-editor';
import { Reaction, ReactionIcon } from './reaction-editor';

export function PostActions({
  postId,
  reactions,
}: {
  postId: string;
  reactions: ReactionSummary[];
}) {
  const emojiRef = useRef<HTMLDivElement>(null);
  const commentRef = useRef<HTMLDivElement>(null);

  const toast = useToastActions();

  const [initialReactions, setInitialReactions] = useState(reactions);
  const [viewCommentEditor, setViewCommentEditor] = useState(false);
  const [viewEmoji, setViewEmoji] = useState(false);

  useEffect(() => {
    if (!viewEmoji) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!emojiRef.current?.contains(e.target as Node)) setViewEmoji(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setViewEmoji(false);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [viewEmoji]);

  useEffect(() => {
    if (!viewCommentEditor) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!commentRef.current?.contains(e.target as Node)) setViewCommentEditor(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setViewCommentEditor(false);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [viewCommentEditor]);

  const [optimisticEmoji, addOptimisticEmoji] = useOptimistic(
    initialReactions,
    (current, emoji: string) => {
      const existing = current.find((r) => r.emoji === emoji);

      if (existing?.mine) return current;

      if (existing) {
        return current.map((r) =>
          r.emoji === emoji ? { ...r, count: r.count + 1, mine: true } : r,
        );
      }

      return [...current, { emoji, count: 1, mine: true }];
    },
  );

  function handleReaction(emoji: string) {
    if (reactions.some((r) => r.emoji === emoji && r.mine)) return;
    startTransition(async () => {
      addOptimisticEmoji(emoji);
      try {
        const fresh = await addPostReaction(postId, emoji);
        startTransition(() => setInitialReactions(fresh));
      } catch (err) {
        console.error(err);
        toast.current.add({
          type: 'error',
          title: "That reaction didn't save",
          description: 'Your emoji is still here, so please try again.',
        });
        return;
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 pt-2 md:flex-row md:items-center md:justify-between lg:pt-4">
        <div className="center flex gap-x-2">
          <ReactionIcon openEmojiAction={() => setViewEmoji((o) => !o)} />
          <CommentIcon openEditorAction={() => setViewCommentEditor((o) => !o)} />
        </div>
        <div className="flex items-center gap-x-1.5 sm:gap-x-3">
          {optimisticEmoji.map((unified) => {
            const icon = getEmojiByUnified(unified.emoji);
            return (
              <dl key={unified.emoji} className="flex items-center gap-x-0.5">
                <dt className="text-base sm:text-lg">{icon?.emoji}</dt>
                <dd className="text-xxs flex size-3 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-zinc-800 tabular-nums sm:size-4 dark:bg-black dark:text-white">
                  {unified.count}
                </dd>
              </dl>
            );
          })}
        </div>
      </div>
      {viewEmoji && <Reaction ref={emojiRef} emojiAction={handleReaction} />}
      {viewCommentEditor && <CommentEditor ref={commentRef} postId={postId} />}
    </div>
  );
}
