import { sql } from 'drizzle-orm';
import * as t from 'drizzle-orm/pg-core';
import { pgEnum, pgTable as table } from 'drizzle-orm/pg-core';

import { tz } from '../helpers';
import { userProfile } from './user';

export const waitlistStatusEnum = pgEnum('waitlist_status', [
  'signed_up',
  'invite_sent',
  'rejected',
]);

export const memberTypeEnum = pgEnum('member_type', ['citizen', 'expert']);

export const waitlistUser = table('waitlist_user', {
  id: t.uuid('id').defaultRandom().primaryKey(),
  email: t.varchar('email').notNull().unique(),
  type: memberTypeEnum().default('citizen').notNull(),
  status: waitlistStatusEnum().default('signed_up').notNull(),
  createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
});

export const invitation = table(
  'invitation',
  {
    id: t.uuid('id').defaultRandom().primaryKey(),
    email: t.varchar('email').notNull(),
    emailError: t.text('email_error'),
    type: memberTypeEnum().default('citizen').notNull(),
    tokenHash: t.varchar('token_hash', { length: 64 }).notNull().unique(),
    waitlistUserId: t
      .uuid('waitlist_user_id')
      .references(() => waitlistUser.id, { onDelete: 'set null' }),
    invitedById: t
      .uuid('invited_by_id')
      .references(() => userProfile.userId, { onDelete: 'set null' }),
    expiresAt: t.timestamp('expires_at', tz).notNull(),
    usedAt: t.timestamp('used_at', tz),
    revokedAt: t.timestamp('revoked_at', tz),
    createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
  },
  (table) => [
    t.index('invitation_email_idx').on(table.email),
    t
      .uniqueIndex('invitation_active_email_idx')
      .on(table.email)
      .where(sql`${table.usedAt} IS NULL AND ${table.revokedAt} IS NULL`),
  ],
);
