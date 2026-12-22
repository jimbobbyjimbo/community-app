import * as t from 'drizzle-orm/pg-core';
import { pgTable as table } from 'drizzle-orm/pg-core';

import { tz } from '../helpers';

export const rateLimit = table('rate_limit', {
  key: t.varchar('key', { length: 64 }).primaryKey(),
  count: t.integer('count').notNull().default(1),
  expiresAt: t.timestamp('expires_at', tz).notNull(),
});
