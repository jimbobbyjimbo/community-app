import { sql } from 'drizzle-orm';
import * as t from 'drizzle-orm/pg-core';
import { pgEnum, pgTable as table } from 'drizzle-orm/pg-core';

import { tz } from '../helpers';
import { userInNeonAuth } from '../neon-auth';
import { comment, post } from './feed';

export const userRoleEnum = pgEnum('user_role', ['member', 'expert', 'moderator', 'admin']);

export const followNotificationsEnum = pgEnum('follow_notifications', ['all', 'post_only']);

export const colourSchemeEnum = pgEnum('colour_scheme', [
  'teal',
  'slate',
  'blue',
  'green',
  'pink',
  'purple',
  'black',
  'white',
]);

export const themeModeEnum = t.pgEnum('theme_mode', ['system', 'light', 'dark']);

export const fontSizeEnum = pgEnum('font_size', ['small', 'regular', 'large', 'extraLarge']);

export const motionPrefEnum = t.pgEnum('motion_pref', ['system', 'reduce', 'full']);

export const userProfile = table('user_profile', {
  id: t.uuid('id').defaultRandom().primaryKey(),
  userId: t
    .uuid('user_id')
    .notNull()
    .unique()
    .references(() => userInNeonAuth.id, { onDelete: 'cascade' }),
  role: userRoleEnum().default('member').notNull(),
  username: t.varchar('username', { length: 60 }).notNull().unique(),
  bio: t.text('bio'),
  region: t.varchar('region', { length: 80 }),
  avatarKey: t.text('avatar_key'),
  avatarSmallKey: t.text('avatar_small_key'),
  expertTitle: t.varchar('expert_title', { length: 120 }),
  createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
  updatedAt: t.timestamp('updated_at', tz).$onUpdate(() => new Date()),
});

export const followers = table(
  'followers',
  {
    id: t.serial('id').primaryKey(),
    userId: t
      .uuid('user_id')
      .notNull()
      .references(() => userProfile.userId, { onDelete: 'cascade' }),
    followsUserId: t
      .uuid('follows_user_id')
      .notNull()
      .references(() => userProfile.userId, { onDelete: 'cascade' }),
    notifications: followNotificationsEnum().notNull().default('all'),
    createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
  },
  (table) => [
    t.unique('followers_pair_uq').on(table.userId, table.followsUserId),
    t.index('followers_follows_idx').on(table.followsUserId),
    t.check('followers_not_self_chk', sql`${table.userId} <> ${table.followsUserId}`),
  ],
);

export const notifications = table(
  'notifications',
  {
    id: t.serial('id').primaryKey(),
    userId: t
      .uuid('user_id')
      .notNull()
      .references(() => userProfile.userId, { onDelete: 'cascade' }),
    actorId: t
      .uuid('actor_id')
      .notNull()
      .references(() => userProfile.userId, { onDelete: 'set null' }),
    postId: t.uuid('post_id').references(() => post.id, { onDelete: 'cascade' }),
    commentId: t.uuid('comment_id').references(() => comment.id, { onDelete: 'cascade' }),
    readAt: t.timestamp('read_at', tz),
    createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
  },
  (table) => [t.index('notification_read_idx').on(table.userId, table.readAt)],
);

export const blocks = table(
  'blocks',
  {
    id: t.serial('id').primaryKey(),
    userId: t
      .uuid('user_id')
      .notNull()
      .references(() => userProfile.userId, { onDelete: 'cascade' }),
    blockUserId: t
      .uuid('block_user_id')
      .notNull()
      .references(() => userProfile.userId, { onDelete: 'cascade' }),
    createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
  },
  (table) => [
    t.unique('blocks_pair_uq').on(table.userId, table.blockUserId),
    t.index('blocks_blocked_idx').on(table.blockUserId),
    t.check('blocks_not_self_chk', sql`${table.userId} <> ${table.blockUserId}`),
  ],
);

export const badge = table('badge', {
  id: t.serial('id').primaryKey(),
  slug: t.varchar('slug', { length: 60 }).notNull().unique(),
  name: t.varchar('name', { length: 80 }).notNull(),
  description: t.text('description'),
  iconKey: t.text('icon_key').unique(),
  isAutomatic: t.boolean('is_automatic').notNull().default(false),
  createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
});

export const userBadge = table(
  'user_badge',
  {
    userId: t
      .uuid('user_id')
      .notNull()
      .references(() => userProfile.userId, { onDelete: 'cascade' }),
    badgeId: t
      .integer('badge_id')
      .notNull()
      .references(() => badge.id, { onDelete: 'cascade' }),
    awardedBy: t.uuid('awarded_by').references(() => userProfile.userId, { onDelete: 'set null' }),
    awardedAt: t.timestamp('awarded_at', tz).notNull().defaultNow(),
  },
  (table) => [t.primaryKey({ columns: [table.userId, table.badgeId] })],
);

export const userPreferences = table('user_preferences', {
  userId: t
    .uuid('user_id')
    .primaryKey()
    .references(() => userProfile.userId, { onDelete: 'cascade' }),
  muted: t.boolean('muted').notNull().default(false),
  mutedUntil: t.timestamp('muted_until', tz),
  colourScheme: colourSchemeEnum('colour_scheme').notNull().default('slate'),
  themeMode: themeModeEnum('theme_mode').notNull().default('system'),
  motionPref: motionPrefEnum('motion_pref').notNull().default('system'),
  fontSize: fontSizeEnum('font_size').notNull().default('regular'),
  createdAt: t.timestamp('created_at', tz).notNull().defaultNow(),
  updatedAt: t.timestamp('updated_at', tz).$onUpdate(() => new Date()),
});
