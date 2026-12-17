import { formatDistanceToNow } from 'date-fns';
import { io } from 'next/cache';
import Image from 'next/image';
import Link from 'next/link';

import { LinkCardPost } from '@/components/feed/text-editor/link-card';
import type { FeedPost } from '@/data/feed/posts';
import type { LinkPreview } from '@/lib/types';

import { CommentList } from './comments/comment-list';
import { PostContent } from './content';
import { PostActions } from './post-actions';

function isPreview(preview: unknown): preview is LinkPreview {
  return (
    typeof preview === 'object' &&
    preview !== null &&
    typeof (preview as LinkPreview).url === 'string'
  );
}

async function setDatePosted(date: Date) {
  await io();
  return formatDistanceToNow(date, { addSuffix: true });
}

export function Postcard({ post }: { post: FeedPost }) {
  if (!post || !post.author) return;
  const postDate = setDatePosted(post.createdAt);
  return (
    <div className="relative space-y-2 rounded-md bg-zinc-50 px-4 py-2 lg:space-y-6 dark:bg-black/60">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-x-1.5 sm:gap-x-2">
          {post.author.avatarSrc && (
            <div className="relative size-6 overflow-hidden rounded-full border-2 border-zinc-400 bg-white sm:size-8 dark:border-zinc-600">
              <Image src={post.author.avatarSrc} alt="" width={32} height={32} unoptimized />
            </div>
          )}
          <Link
            href={`/feed/members/${encodeURIComponent(post.author.username ?? '')}`}
            className="text-xs font-semibold text-teal-600 sm:text-sm/6 dark:text-teal-400"
          >
            @{post.author?.username}
          </Link>
          {post.commentCount > 0 && (
            <aside className="text-xs text-zinc-600 dark:text-zinc-400">{`${post.commentCount} comment${post.commentCount > 1 ? 's' : ''}`}</aside>
          )}
        </div>
        <p className="text-xxs font-light tracking-tight text-zinc-600 sm:text-xs dark:text-zinc-400">
          {postDate}
        </p>
      </div>
      <PostContent content={post.content} />
      {isPreview(post.linkPreview) && <LinkCardPost preview={post.linkPreview} />}
      <PostActions postId={post.id} reactions={post.reactions} />
      <CommentList postId={post.id} comments={post.comments} total={post.commentCount} />
    </div>
  );
}
