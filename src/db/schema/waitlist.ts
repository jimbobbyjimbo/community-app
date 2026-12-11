import * as t from 'drizzle-orm/pg-core';
import { pgEnum, pgTable as table } from 'drizzle-orm/pg-core';

import { tz } from '@/db/helpers';

import { userTypeEnum } from './user';

export const waitlistStatusEnum = pgEnum('waitlist_status', [
  'pending',
  'invited',
  'rejected',
  'completed',
]);

export const waitlistUser = table('waitlist_user', {
  id: t.uuid('id').defaultRandom().primaryKey(),
  email: t.varchar('email').notNull().unique(),
  type: userTypeEnum().default('citizen').notNull(),
  status: waitlistStatusEnum().default('pending').notNull(),
  revoked: t.boolean('revoked').default(false).notNull(),
  createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
});
