import { sql } from 'drizzle-orm';
import * as t from 'drizzle-orm/pg-core';
import { pgEnum, pgTable as table } from 'drizzle-orm/pg-core';

import { tz } from '../helpers';
import { comment, post } from './feed';
import { userProfile } from './user';

export const reportStatusEnum = pgEnum('report_status', ['open', 'actioned', 'dismissed']);
export const reportReasonEnum = pgEnum('report_reason', [
  'spam',
  'harassment',
  'misinformation',
  'off_topic',
  'other',
]);

export const report = table(
  'report',
  {
    id: t.uuid('id').defaultRandom().primaryKey(),
    reporterId: t
      .uuid('reporter_id')
      .references(() => userProfile.userId, { onDelete: 'set null' }),
    postId: t.uuid('post_id').references(() => post.id, { onDelete: 'cascade' }),
    commentId: t.uuid('comment_id').references(() => comment.id, { onDelete: 'cascade' }),
    reason: reportReasonEnum().notNull(),
    details: t.text('details'),
    status: reportStatusEnum().notNull().default('open'),
    // FIX: nullable — a new report hasn't been resolved by anyone yet
    resolvedBy: t
      .uuid('resolved_by')
      .references(() => userProfile.userId, { onDelete: 'set null' }),
    resolvedAt: t.timestamp('resolved_at', tz),
    resolutionNote: t.text('resolution_note'),
    createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
  },
  (table) => [
    t.index('report_queue_idx').on(table.status, table.createdAt),
    t.check('report_one_target_chk', sql`num_nonnulls(${table.postId}, ${table.commentId}) = 1`),
    t
      .uniqueIndex('report_reporter_post_uq')
      .on(table.reporterId, table.postId)
      .where(sql`${table.postId} is not null`),
    t
      .uniqueIndex('report_reporter_comment_uq')
      .on(table.reporterId, table.commentId)
      .where(sql`${table.commentId} is not null`),
  ],
);

export const moderationLog = table(
  'moderation_log',
  {
    id: t.bigserial('id', { mode: 'number' }).primaryKey(),
    actorId: t.uuid('actor_id').references(() => userProfile.userId, { onDelete: 'set null' }),
    action: t.varchar('action', { length: 40 }).notNull(),
    targetType: t.varchar('target_type', { length: 20 }).notNull(),
    targetId: t.uuid('target_id').notNull(),
    reportId: t.uuid('report_id').references(() => report.id, { onDelete: 'set null' }),
    note: t.text('note'),
    createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
  },
  (table) => [t.index('moderation_log_target_idx').on(table.targetType, table.targetId)],
);
