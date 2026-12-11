import { defineRelations } from 'drizzle-orm';

import * as schema from './schema';

export const relations = defineRelations({ ...schema }, (r) => ({
  // ───────────────────────── People ─────────────────────────
  userProfile: {
    posts: r.many.post({ from: r.user.id, to: r.post.authorId }),
    comments: r.many.comment({ from: r.user.id, to: r.comment.authorId }),
    reactions: r.many.reaction({ from: r.user.id, to: r.reaction.userId }),
    uploads: r.many.media({ from: r.user.id, to: r.media.uploaderId }),

    // Follow graph — junction rows (use when you need `notifications` / `createdAt`)
    followingRows: r.many.followers({ from: r.user.id, to: r.followers.userId }),
    followerRows: r.many.followers({ from: r.user.id, to: r.followers.followsUserId }),
    // Follow graph — straight to the other profiles
    following: r.many.user({
      from: r.user.id.through(r.followers.userId),
      to: r.user.id.through(r.followers.followsUserId),
      alias: 'following',
    }),
    followers: r.many.user({
      from: r.user.id.through(r.followers.followsUserId),
      to: r.user.id.through(r.followers.userId),
      alias: 'followers',
    }),

    // Mentions
    mentionedIn: r.many.post({
      from: r.user.id.through(r.postMentions.userId),
      to: r.post.id.through(r.postMentions.postId),
      alias: 'mentions',
    }),
    preferences: r.one.userPreferences({
      from: r.user.id,
      to: r.userPreferences.userId,
    }),

    // Blocks
    blocking: r.many.user({
      from: r.user.id.through(r.blocks.userId),
      to: r.user.id.through(r.blocks.blockUserId),
      alias: 'blocking',
    }),
    blockedBy: r.many.user({
      from: r.user.id.through(r.blocks.blockUserId),
      to: r.user.id.through(r.blocks.userId),
      alias: 'blockedBy',
    }),

    // Badges — junction rows carry awardedAt / awardedBy
    badgeAwards: r.many.userBadge({ from: r.user.id, to: r.userBadge.userId }),
    badges: r.many.badge({
      from: r.user.id.through(r.userBadge.userId),
      to: r.badge.id.through(r.userBadge.badgeId),
    }),
    badgesAwarded: r.many.userBadge({ from: r.user.id, to: r.userBadge.awardedBy }),

    // Moderation
    reportsFiled: r.many.report({ from: r.user.id, to: r.report.reporterId }),
    reportsResolved: r.many.report({ from: r.user.id, to: r.report.resolvedBy }),
    moderationActions: r.many.moderationLog({
      from: r.user.id,
      to: r.moderationLog.actorId,
    }),
  },

  // ───────────────────────── Mentions ─────────────────────────
  postMentions: {
    post: r.one.post({ from: r.postMentions.postId, to: r.post.id, optional: false }),
    user: r.one.user({
      from: r.postMentions.userId,
      to: r.user.id,
      optional: false,
    }),
  },

  // ───────────────────────── Feed ─────────────────────────
  category: {
    posts: r.many.post({ from: r.category.id, to: r.post.categoryId }),
  },

  post: {
    author: r.one.user({ from: r.post.authorId, to: r.user.id }),
    category: r.one.category({ from: r.post.categoryId, to: r.category.id }),
    comments: r.many.comment({ from: r.post.id, to: r.comment.postId }),
    // Post mentions
    mentions: r.many.user({
      from: r.post.id.through(r.postMentions.postId),
      to: r.user.id.through(r.postMentions.userId),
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
    author: r.one.user({ from: r.comment.authorId, to: r.user.id }),
    parent: r.one.comment({ from: r.comment.parentId, to: r.comment.id, alias: 'thread' }),
    replies: r.many.comment({ from: r.comment.id, to: r.comment.parentId, alias: 'thread' }),
    reactions: r.many.reaction({ from: r.comment.id, to: r.reaction.commentId }),
    media: r.many.media({ from: r.comment.id, to: r.media.commentId }),
    reports: r.many.report({ from: r.comment.id, to: r.report.commentId }),
  },

  reaction: {
    user: r.one.user({ from: r.reaction.userId, to: r.user.id, optional: false }),
    post: r.one.post({ from: r.reaction.postId, to: r.post.id }),
    comment: r.one.comment({ from: r.reaction.commentId, to: r.comment.id }),
  },

  media: {
    uploader: r.one.user({ from: r.media.uploaderId, to: r.user.id }),
    post: r.one.post({ from: r.media.postId, to: r.post.id }),
    comment: r.one.comment({ from: r.media.commentId, to: r.comment.id }),
  },

  // ───────────────────────── Social graph (junction rows) ─────────────────────────
  followers: {
    follower: r.one.user({
      from: r.followers.userId,
      to: r.user.id,
      optional: false,
    }),
    followed: r.one.user({
      from: r.followers.followsUserId,
      to: r.user.id,
      optional: false,
    }),
  },

  blocks: {
    blocker: r.one.user({
      from: r.blocks.userId,
      to: r.user.id,
      optional: false,
    }),
    blocked: r.one.user({
      from: r.blocks.blockUserId,
      to: r.user.id,
      optional: false,
    }),
  },

  // ───────────────────────── Moderation ─────────────────────────
  report: {
    reporter: r.one.user({ from: r.report.reporterId, to: r.user.id }),
    resolver: r.one.user({ from: r.report.resolvedBy, to: r.user.id }),
    post: r.one.post({ from: r.report.postId, to: r.post.id }),
    comment: r.one.comment({ from: r.report.commentId, to: r.comment.id }),
    logEntries: r.many.moderationLog({ from: r.report.id, to: r.moderationLog.reportId }),
  },

  // target_type/target_id is polymorphic, so it has no relation — look it up by type in code
  moderationLog: {
    actor: r.one.user({ from: r.moderationLog.actorId, to: r.user.id }),
    report: r.one.report({ from: r.moderationLog.reportId, to: r.report.id }),
  },

  // ───────────────────────── Badges ─────────────────────────
  badge: {
    awards: r.many.userBadge({ from: r.badge.id, to: r.userBadge.badgeId }),
    holders: r.many.user({
      from: r.badge.id.through(r.userBadge.badgeId),
      to: r.user.id.through(r.userBadge.userId),
    }),
  },

  userBadge: {
    user: r.one.user({
      from: r.userBadge.userId,
      to: r.user.id,
      optional: false,
    }),
    badge: r.one.badge({ from: r.userBadge.badgeId, to: r.badge.id, optional: false }),
    awardedByUser: r.one.user({ from: r.userBadge.awardedBy, to: r.user.id }),
  },
}));
