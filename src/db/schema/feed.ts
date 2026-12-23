import { sql } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';
import * as t from 'drizzle-orm/pg-core';
import { pgEnum, pgTable as table } from 'drizzle-orm/pg-core';
import type { SerializedEditorState } from 'lexical';

import type { LinkPreview } from '@/lib/types';

import { tz } from '../helpers';
import { userProfile } from './user';

export const contentStatusEnum = pgEnum('content_status', [
  'draft',
  'published',
  'hidden',
  'removed',
  'deleted',
]);

export const mediaKindEnum = pgEnum('media_kind', ['image', 'video', 'document']);
export const mediaStatusEnum = pgEnum('media_status', ['pending', 'done', 'public']);

export const category = table('category', {
  id: t.serial('id').primaryKey(),
  slug: t.varchar('slug', { length: 60 }).notNull().unique(),
  name: t.varchar('name', { length: 80 }).notNull(),
  description: t.text('description'),
  sortOrder: t.integer('sort_order').notNull().default(0),
  isArchived: t.boolean('is_archived').notNull().default(false),
});

export const post = table(
  'post',
  {
    id: t.uuid('id').defaultRandom().primaryKey(),
    authorId: t.uuid('author_id').references(() => userProfile.userId, { onDelete: 'set null' }),
    categoryId: t.integer('category_id').references(() => category.id, { onDelete: 'set null' }),
    content: t.jsonb('content').$type<SerializedEditorState>().notNull(),
    linkPreview: t.jsonb('link_preview').$type<LinkPreview>(),
    status: contentStatusEnum().default('published').notNull(),
    isPinned: t.boolean('is_pinned').default(false).notNull(),
    helpNeeded: t.boolean('help_needed').default(false).notNull(),
    resolved: t.boolean('resolved').default(false).notNull(),
    commentCount: t.integer('comment_count').notNull().default(0),
    createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
    updatedAt: t.timestamp('updated_at', tz).$onUpdate(() => new Date()),
    editedAt: t.timestamp('edited_at', tz),
  },
  (table) => [
    t.index('post_feed_idx').on(table.status, table.createdAt, table.id),
    t.index('post_category_feed_idx').on(table.categoryId, table.status, table.createdAt, table.id),
    t.index('post_author_idx').on(table.authorId),
    t.index('post_help_needed_idx').on(table.helpNeeded, table.resolved, table.id),
  ],
);

export const hashtag = table(
  'hashtag',
  {
    id: t.serial('id').primaryKey(),
    label: t.varchar('label', { length: 60 }).notNull().unique(),
    createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
  },
  (table) => [t.index('hashtag_label_trgm_idx').using('gin', sql`${table.label} gin_trgm_ops`)],
);

export const postHashtag = table(
  'post_hashtag',
  {
    postId: t
      .uuid('post_id')
      .notNull()
      .references(() => post.id, { onDelete: 'cascade' }),
    hashtagId: t
      .integer('hashtag_id')
      .notNull()
      .references(() => hashtag.id, { onDelete: 'cascade' }),
  },
  (table) => [
    t.primaryKey({ columns: [table.postId, table.hashtagId] }),
    t.index('post_hashtag_hashtag_idx').on(table.hashtagId),
  ],
);

export const postMentions = table(
  'post_mentions',
  {
    userId: t
      .uuid('user_id')
      .notNull()
      .references(() => userProfile.userId, { onDelete: 'cascade' }),
    postId: t
      .uuid('post_id')
      .notNull()
      .references(() => post.id, { onDelete: 'cascade' }),
  },
  (table) => [
    t.primaryKey({ columns: [table.userId, table.postId] }),
    t.index('post_mentions_post_idx').on(table.postId),
  ],
);

export const comment = table(
  'comment',
  {
    id: t.uuid('id').defaultRandom().primaryKey(),
    postId: t
      .uuid('post_id')
      .notNull()
      .references(() => post.id, { onDelete: 'cascade' }),
    parentId: t
      .uuid('parent_id')
      .references((): AnyPgColumn => comment.id, { onDelete: 'cascade' }),
    authorId: t.uuid('author_id').references(() => userProfile.userId, { onDelete: 'set null' }),
    content: t.jsonb('content').$type<SerializedEditorState>().notNull(),
    status: contentStatusEnum().notNull().default('published'),
    createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
    updatedAt: t.timestamp('updated_at', tz).$onUpdate(() => new Date()),
    editedAt: t.timestamp('edited_at', tz),
  },
  (table) => [
    t.index('comment_post_created_idx').on(table.postId, table.createdAt, table.id),
    t.index('comment_parent_idx').on(table.parentId),
    t.index('comment_author_idx').on(table.authorId),
  ],
);

export const commentHashtag = table(
  'comment_hashtag',
  {
    commentId: t
      .uuid('comment_id')
      .notNull()
      .references(() => comment.id, { onDelete: 'cascade' }),
    hashtagId: t
      .integer('hashtag_id')
      .notNull()
      .references(() => hashtag.id, { onDelete: 'cascade' }),
  },
  (table) => [
    t.primaryKey({ columns: [table.commentId, table.hashtagId] }),
    t.index('comment_hashtag_hashtag_idx').on(table.hashtagId),
  ],
);

export const commentMentions = table(
  'comment_mentions',
  {
    userId: t
      .uuid('user_id')
      .notNull()
      .references(() => userProfile.userId, { onDelete: 'cascade' }),
    commentId: t
      .uuid('comment_id')
      .notNull()
      .references(() => comment.id, { onDelete: 'cascade' }),
  },
  (table) => [
    t.primaryKey({ columns: [table.userId, table.commentId] }),
    t.index('comment_mentions_comment_idx').on(table.commentId),
  ],
);

export const reaction = table(
  'reaction',
  {
    id: t.uuid('id').defaultRandom().primaryKey(),
    userId: t
      .uuid('user_id')
      .notNull()
      .references(() => userProfile.userId, { onDelete: 'cascade' }),
    postId: t.uuid('post_id').references(() => post.id, { onDelete: 'cascade' }),
    commentId: t.uuid('comment_id').references(() => comment.id, { onDelete: 'cascade' }),
    emoji: t.varchar('emoji', { length: 32 }).notNull(),
    createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
  },
  (table) => [
    t.check('reaction_one_target_chk', sql`num_nonnulls(${table.postId}, ${table.commentId}) = 1`),
    t
      .unique('reaction_user_target_emoji_uq')
      .on(table.userId, table.postId, table.commentId, table.emoji)
      .nullsNotDistinct(),
    t.index('reaction_post_idx').on(table.postId),
    t.index('reaction_comment_idx').on(table.commentId),
  ],
);

export const media = table(
  'media',
  {
    id: t.uuid('id').defaultRandom().primaryKey(),
    status: mediaStatusEnum().notNull().default('pending'),
    uploaderId: t
      .uuid('uploader_id')
      .references(() => userProfile.userId, { onDelete: 'set null' }),
    postId: t.uuid('post_id').references(() => post.id, { onDelete: 'cascade' }),
    commentId: t.uuid('comment_id').references(() => comment.id, { onDelete: 'cascade' }),
    kind: mediaKindEnum().notNull(),
    filename: t.text('filename').notNull(),
    s3Key: t.text('s3_key').notNull().unique(),
    thumbKey: t.text('thumb_key'),
    mimeType: t.varchar('mime_type', { length: 100 }).notNull(),
    sizeBytes: t.bigint('size_bytes', { mode: 'number' }).notNull(),
    width: t.integer('width'),
    height: t.integer('height'),
    durationSec: t.integer('duration_sec'),
    altText: t.text('alt_text'),
    sortOrder: t.integer('sort_order').notNull().default(0),
    createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
  },
  (table) => [
    t.check(
      'media_at_most_one_target_chk',
      sql`num_nonnulls(${table.postId}, ${table.commentId}) <= 1`,
    ),
    t.index('media_post_idx').on(table.postId),
    t.index('media_comment_idx').on(table.commentId),
    t.index('media_kind_created_idx').on(table.kind, table.createdAt),
    t
      .index('media_orphan_created_idx')
      .on(table.createdAt)
      .where(sql`${table.postId} is null and ${table.commentId} is null`),
  ],
);
