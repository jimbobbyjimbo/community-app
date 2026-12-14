import { defineRelations } from 'drizzle-orm';

import { userInNeonAuth } from './neon-auth';
import * as schema from './schema';

export const relations = defineRelations({ ...schema, userInNeonAuth }, (r) => ({
  // ───────────────────────── People ─────────────────────────
  userProfile: {
    authUser: r.one.userInNeonAuth({
      from: r.userProfile.userId,
      to: r.userInNeonAuth.id,
      optional: false,
    }),

    posts: r.many.post({ from: r.userProfile.userId, to: r.post.authorId }),
    comments: r.many.comment({ from: r.userProfile.userId, to: r.comment.authorId }),
    reactions: r.many.reaction({ from: r.userProfile.userId, to: r.reaction.userId }),
    uploads: r.many.media({ from: r.userProfile.userId, to: r.media.uploaderId }),

    // Follow graph — junction rows (use when you need `notifications` / `createdAt`)
    followingRows: r.many.followers({ from: r.userProfile.userId, to: r.followers.userId }),
    followerRows: r.many.followers({ from: r.userProfile.userId, to: r.followers.followsUserId }),
    // Follow graph — straight to the other profiles
    following: r.many.userProfile({
      from: r.userProfile.userId.through(r.followers.userId),
      to: r.userProfile.userId.through(r.followers.followsUserId),
      alias: 'following',
    }),
    followers: r.many.userProfile({
      from: r.userProfile.userId.through(r.followers.followsUserId),
      to: r.userProfile.userId.through(r.followers.userId),
      alias: 'followers',
    }),

    // Mentions
    mentionedIn: r.many.post({
      from: r.userProfile.userId.through(r.postMentions.userId),
      to: r.post.id.through(r.postMentions.postId),
      alias: 'mentions',
    }),
    preferences: r.one.userPreferences({
      from: r.userProfile.userId,
      to: r.userPreferences.userId,
    }),

    // Blocks
    blocking: r.many.userProfile({
      from: r.userProfile.userId.through(r.blocks.userId),
      to: r.userProfile.userId.through(r.blocks.blockUserId),
      alias: 'blocking',
    }),
    blockedBy: r.many.userProfile({
      from: r.userProfile.userId.through(r.blocks.blockUserId),
      to: r.userProfile.userId.through(r.blocks.userId),
      alias: 'blockedBy',
    }),

    // Badges — junction rows carry awardedAt / awardedBy
    badgeAwards: r.many.userBadge({ from: r.userProfile.userId, to: r.userBadge.userId }),
    badges: r.many.badge({
      from: r.userProfile.userId.through(r.userBadge.userId),
      to: r.badge.id.through(r.userBadge.badgeId),
    }),
    badgesAwarded: r.many.userBadge({ from: r.userProfile.userId, to: r.userBadge.awardedBy }),

    // Moderation
    reportsFiled: r.many.report({ from: r.userProfile.userId, to: r.report.reporterId }),
    reportsResolved: r.many.report({ from: r.userProfile.userId, to: r.report.resolvedBy }),
    moderationActions: r.many.moderationLog({
      from: r.userProfile.userId,
      to: r.moderationLog.actorId,
    }),
  },

  // ───────────────────────── Mentions ─────────────────────────
  postMentions: {
    post: r.one.post({ from: r.postMentions.postId, to: r.post.id, optional: false }),
    user: r.one.userProfile({
      from: r.postMentions.userId,
      to: r.userProfile.userId,
      optional: false,
    }),
  },

  // ───────────────────────── Feed ─────────────────────────
  category: {
    posts: r.many.post({ from: r.category.id, to: r.post.categoryId }),
  },

  post: {
    author: r.one.userProfile({ from: r.post.authorId, to: r.userProfile.userId }),
    category: r.one.category({ from: r.post.categoryId, to: r.category.id }),
    comments: r.many.comment({ from: r.post.id, to: r.comment.postId }),
    // Post mentions
    mentions: r.many.userProfile({
      from: r.post.id.through(r.postMentions.postId),
      to: r.userProfile.userId.through(r.postMentions.userId),
      alias: 'mentions',
    }),
    // Top-level comments only (replies hang off each comment)
    topLevelComments: r.many.comment({
      from: r.post.id,
      to: r.comment.postId,
      where: { parentId: { isNull: true } },
    }),
    hashtags: r.many.hashtag({
      from: r.post.id.through(r.postHashtag.postId),
      to: r.hashtag.id.through(r.postHashtag.hashtagId),
    }),
    reactions: r.many.reaction({ from: r.post.id, to: r.reaction.postId }),
    media: r.many.media({ from: r.post.id, to: r.media.postId }),
    reports: r.many.report({ from: r.post.id, to: r.report.postId }),
  },

  hashtag: {
    posts: r.many.post({
      from: r.hashtag.id.through(r.postHashtag.hashtagId),
      to: r.post.id.through(r.postHashtag.postId),
    }),
  },

  postHashtag: {
    post: r.one.post({ from: r.postHashtag.postId, to: r.post.id, optional: false }),
    hashtag: r.one.hashtag({ from: r.postHashtag.hashtagId, to: r.hashtag.id, optional: false }),
  },

  // ───────────────────────── Threads ─────────────────────────
  comment: {
    post: r.one.post({ from: r.comment.postId, to: r.post.id, optional: false }),
    author: r.one.userProfile({ from: r.comment.authorId, to: r.userProfile.userId }),
    parent: r.one.comment({ from: r.comment.parentId, to: r.comment.id, alias: 'thread' }),
    replies: r.many.comment({ from: r.comment.id, to: r.comment.parentId, alias: 'thread' }),
    reactions: r.many.reaction({ from: r.comment.id, to: r.reaction.commentId }),
    media: r.many.media({ from: r.comment.id, to: r.media.commentId }),
    reports: r.many.report({ from: r.comment.id, to: r.report.commentId }),
  },

  reaction: {
    user: r.one.userProfile({ from: r.reaction.userId, to: r.userProfile.userId, optional: false }),
    post: r.one.post({ from: r.reaction.postId, to: r.post.id }),
    comment: r.one.comment({ from: r.reaction.commentId, to: r.comment.id }),
  },

  media: {
    uploader: r.one.userProfile({ from: r.media.uploaderId, to: r.userProfile.userId }),
    post: r.one.post({ from: r.media.postId, to: r.post.id }),
    comment: r.one.comment({ from: r.media.commentId, to: r.comment.id }),
  },

  // ───────────────────────── Social graph (junction rows) ─────────────────────────
  followers: {
    follower: r.one.userProfile({
      from: r.followers.userId,
      to: r.userProfile.userId,
      optional: false,
    }),
    followed: r.one.userProfile({
      from: r.followers.followsUserId,
      to: r.userProfile.userId,
      optional: false,
    }),
  },

  blocks: {
    blocker: r.one.userProfile({
      from: r.blocks.userId,
      to: r.userProfile.userId,
      optional: false,
    }),
    blocked: r.one.userProfile({
      from: r.blocks.blockUserId,
      to: r.userProfile.userId,
      optional: false,
    }),
  },

  // ───────────────────────── Moderation ─────────────────────────
  report: {
    reporter: r.one.userProfile({ from: r.report.reporterId, to: r.userProfile.userId }),
    resolver: r.one.userProfile({ from: r.report.resolvedBy, to: r.userProfile.userId }),
    post: r.one.post({ from: r.report.postId, to: r.post.id }),
    comment: r.one.comment({ from: r.report.commentId, to: r.comment.id }),
    logEntries: r.many.moderationLog({ from: r.report.id, to: r.moderationLog.reportId }),
  },

  // target_type/target_id is polymorphic, so it has no relation — look it up by type in code
  moderationLog: {
    actor: r.one.userProfile({ from: r.moderationLog.actorId, to: r.userProfile.userId }),
    report: r.one.report({ from: r.moderationLog.reportId, to: r.report.id }),
  },

  // ───────────────────────── Badges ─────────────────────────
  badge: {
    awards: r.many.userBadge({ from: r.badge.id, to: r.userBadge.badgeId }),
    holders: r.many.userProfile({
      from: r.badge.id.through(r.userBadge.badgeId),
      to: r.userProfile.userId.through(r.userBadge.userId),
    }),
  },

  userBadge: {
    user: r.one.userProfile({
      from: r.userBadge.userId,
      to: r.userProfile.userId,
      optional: false,
    }),
    badge: r.one.badge({ from: r.userBadge.badgeId, to: r.badge.id, optional: false }),
    awardedByUser: r.one.userProfile({ from: r.userBadge.awardedBy, to: r.userProfile.userId }),
  },
}));
