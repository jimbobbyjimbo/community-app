'use client';

import cx from 'classix';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import { useState, useTransition } from 'react';

import { loadAllComments } from '@/actions/auth/comments';
import { CommentContent } from '@/components/feed/timeline/content';
import type { PostComment } from '@/data/feed/comments';

function CommentCard({ comment }: { comment: PostComment }) {
  if (!comment || !comment.author) return;

  const speechBubble = comment.mine
    ? 'bg-teal-100 after:border-r-teal-100 dark:bg-teal-950 dark:after:border-r-teal-950'
    : 'bg-zinc-200 after:border-r-zinc-200 dark:bg-zinc-900 dark:after:border-r-zinc-900';

  return (
    <div className="flex flex-col gap-y-4">
      <aside className="flex items-baseline gap-x-1">
        {comment.mine ? (
          <p className="text-xxs font-semibold text-white/60 sm:text-sm dark:text-white/30">You</p>
        ) : (
          <Link
            href={`/feed/members/${encodeURIComponent(comment.author.username ?? '')}`}
            className="text-xxs semibold font-semibold text-white/60 sm:text-sm dark:text-white/30"
          >{`@${comment.author?.username}`}</Link>
        )}
        <p className="text-xxs semibold font-light text-white/60 sm:text-xs dark:text-white/30">
          replied {formatDistanceToNow(comment.createdAt, { addSuffix: true })}
        </p>
      </aside>
      <div
        className={cx(
          "relative ml-1 w-fit rounded-md p-3 after:absolute after:-top-4.5 after:left-4 after:rotate-90 after:border-12 after:border-l-0 after:border-transparent after:content-['']",
          speechBubble,
        )}
      >
        <CommentContent content={comment.content} />
      </div>
    </div>
  );
}

export function CommentList({
  postId,
  comments,
  total,
}: {
  postId: string;
  comments: PostComment[];
  total: number;
}) {
  const [all, setAll] = useState<PostComment[] | null>(null);
  const [pending, startTransition] = useTransition();

  const shown = all
    ? [...all, ...comments.filter((c) => !all.some((a) => a.id === c.id))]
    : comments;

  return (
    <div className="relative mb-2 md:mb-4">
      <ul className="mx-2 space-y-6 md:mx-4">
        {shown.map((c) => (
          <li key={c.id}>
            <CommentCard comment={c} />
          </li>
        ))}
      </ul>
      {!all && total > comments.length && (
        <button
          disabled={pending}
          onClick={() => startTransition(async () => setAll(await loadAllComments(postId)))}
          className="mt-6 w-full cursor-pointer rounded-md bg-zinc-200 py-2 text-xs font-medium tracking-tight text-zinc-800 transition-colors duration-200 ease-out hover:bg-zinc-300 hover:text-zinc-900 sm:text-sm/6 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-950 dark:hover:text-zinc-100"
        >
          {pending ? 'Loading…' : `See all ${total} comments`}
        </button>
      )}
    </div>
  );
}
