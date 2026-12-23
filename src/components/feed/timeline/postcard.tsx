import Image from 'next/image';
import Link from 'next/link';

import { LinkCardPost } from '@/components/feed/text-editor/link-card';
import type { FeedPost } from '@/data/feed/posts';
import { setDatePosted } from '@/lib/helpers/dates';
import type { LinkPreview } from '@/lib/types';

import { CommentList } from './comments/comment-list';
import { PostContent } from './content';
import { PostActions } from './post-actions';
import { PostMedia } from './post-media';

function isPreview(preview: unknown): preview is LinkPreview {
  return (
    typeof preview === 'object' &&
    preview !== null &&
    typeof (preview as LinkPreview).url === 'string'
  );
}

export function Postcard({ post }: { post: FeedPost }) {
  if (!post || !post.author) return;
  const postDate = setDatePosted(post.createdAt);
  return (
    <div className="relative space-y-2 rounded-md bg-black/30 p-4 lg:space-y-3 dark:bg-black/60">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-x-1.5 sm:gap-x-2">
          {post.author.avatarSrc && (
            <div className="relative size-6 overflow-hidden rounded-full border-2 border-white/60 bg-black sm:size-8 dark:border-white/30">
              <Image src={post.author.avatarSrc} alt="" width={32} height={32} unoptimized />
            </div>
          )}
          <Link
            href={`/feed/members/${encodeURIComponent(post.author.username ?? '')}`}
            className="font-sans text-xs font-medium text-white/30 transition-colors duration-200 ease-out hover:text-pink-500 sm:text-base"
          >
            @{post.author?.username}
          </Link>
          {post.commentCount > 0 && (
            <aside className="text-xs text-white/60">{`${post.commentCount} comment${post.commentCount > 1 ? 's' : ''}`}</aside>
          )}
        </div>
        <p className="text-xxs font-light tracking-tight text-white/80 sm:text-xs">{postDate}</p>
      </div>
      <PostContent content={post.content} />
      <PostMedia media={post.media} />
      {isPreview(post.linkPreview) && <LinkCardPost preview={post.linkPreview} />}
      <PostActions postId={post.id} reactions={post.reactions} />
      <CommentList postId={post.id} comments={post.comments} total={post.commentCount} />
    </div>
  );
}
