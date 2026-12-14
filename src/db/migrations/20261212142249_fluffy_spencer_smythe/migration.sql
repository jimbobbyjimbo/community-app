CREATE EXTENSION pg_trgm;--> statement-breakpoint
CREATE TYPE "content_status" AS ENUM('draft', 'published', 'hidden', 'removed', 'deleted');--> statement-breakpoint
CREATE TYPE "media_kind" AS ENUM('image', 'video', 'document');--> statement-breakpoint
CREATE TYPE "status" AS ENUM('pending', 'done');--> statement-breakpoint
CREATE TYPE "report_reason" AS ENUM('spam', 'harassment', 'misinformation', 'off_topic', 'other');--> statement-breakpoint
CREATE TYPE "report_status" AS ENUM('open', 'actioned', 'dismissed');--> statement-breakpoint
CREATE TYPE "colour_scheme" AS ENUM('teal', 'slate', 'blue', 'green', 'pink', 'purple');--> statement-breakpoint
CREATE TYPE "follow_notifications" AS ENUM('all', 'post_only');--> statement-breakpoint
CREATE TYPE "font_size" AS ENUM('small', 'regular', 'large', 'extraLarge');--> statement-breakpoint
CREATE TYPE "motion_pref" AS ENUM('system', 'reduce', 'full');--> statement-breakpoint
CREATE TYPE "theme_mode" AS ENUM('system', 'light', 'dark');--> statement-breakpoint
CREATE TYPE "user_role" AS ENUM('member', 'expert', 'moderator', 'admin');--> statement-breakpoint
CREATE TYPE "member_type" AS ENUM('citizen', 'expert');--> statement-breakpoint
CREATE TYPE "waitlist_status" AS ENUM('signed_up', 'profile_pending');--> statement-breakpoint
CREATE TABLE "category" (
	"id" serial PRIMARY KEY,
	"slug" varchar(60) NOT NULL UNIQUE,
	"name" varchar(80) NOT NULL,
	"description" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_archived" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "comment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"post_id" uuid NOT NULL,
	"parent_id" uuid,
	"author_id" uuid,
	"content" jsonb NOT NULL,
	"status" "content_status" DEFAULT 'published'::"content_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone,
	"edited_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "comment_hashtag" (
	"comment_id" uuid,
	"hashtag_id" integer,
	CONSTRAINT "comment_hashtag_pkey" PRIMARY KEY("comment_id","hashtag_id")
);
--> statement-breakpoint
CREATE TABLE "comment_mentions" (
	"user_id" uuid,
	"comment_id" uuid,
	CONSTRAINT "comment_mentions_pkey" PRIMARY KEY("user_id","comment_id")
);
--> statement-breakpoint
CREATE TABLE "hashtag" (
	"id" serial PRIMARY KEY,
	"label" varchar(60) NOT NULL UNIQUE,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"status" "status" DEFAULT 'pending'::"status" NOT NULL,
	"uploader_id" uuid,
	"post_id" uuid,
	"comment_id" uuid,
	"kind" "media_kind" NOT NULL,
	"filename" text NOT NULL,
	"s3_key" text NOT NULL UNIQUE,
	"thumb_key" text,
	"mime_type" varchar(100) NOT NULL,
	"size_bytes" bigint NOT NULL,
	"width" integer,
	"height" integer,
	"duration_sec" integer,
	"alt_text" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_at_most_one_target_chk" CHECK (num_nonnulls("post_id", "comment_id") <= 1)
);
--> statement-breakpoint
CREATE TABLE "post" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"author_id" uuid,
	"category_id" integer,
	"content" jsonb NOT NULL,
	"link_preview" jsonb,
	"status" "content_status" DEFAULT 'published'::"content_status" NOT NULL,
	"is_pinned" boolean DEFAULT false NOT NULL,
	"help_needed" boolean DEFAULT false NOT NULL,
	"resolved" boolean DEFAULT false NOT NULL,
	"comment_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone,
	"edited_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "post_hashtag" (
	"post_id" uuid,
	"hashtag_id" integer,
	CONSTRAINT "post_hashtag_pkey" PRIMARY KEY("post_id","hashtag_id")
);
--> statement-breakpoint
CREATE TABLE "post_mentions" (
	"user_id" uuid,
	"post_id" uuid,
	CONSTRAINT "post_mentions_pkey" PRIMARY KEY("user_id","post_id")
);
--> statement-breakpoint
CREATE TABLE "reaction" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"post_id" uuid,
	"comment_id" uuid,
	"emoji" varchar(32) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reaction_user_target_emoji_uq" UNIQUE NULLS NOT DISTINCT("user_id","post_id","comment_id","emoji"),
	CONSTRAINT "reaction_one_target_chk" CHECK (num_nonnulls("post_id", "comment_id") = 1)
);
--> statement-breakpoint
CREATE TABLE "moderation_log" (
	"id" bigserial PRIMARY KEY,
	"actor_id" uuid,
	"action" varchar(40) NOT NULL,
	"target_type" varchar(20) NOT NULL,
	"target_id" uuid NOT NULL,
	"report_id" uuid,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "report" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"reporter_id" uuid,
	"post_id" uuid,
	"comment_id" uuid,
	"reason" "report_reason" NOT NULL,
	"details" text,
	"status" "report_status" DEFAULT 'open'::"report_status" NOT NULL,
	"resolved_by" uuid,
	"resolved_at" timestamp with time zone,
	"resolution_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "report_one_target_chk" CHECK (num_nonnulls("post_id", "comment_id") = 1)
);
--> statement-breakpoint
CREATE TABLE "badge" (
	"id" serial PRIMARY KEY,
	"slug" varchar(60) NOT NULL UNIQUE,
	"name" varchar(80) NOT NULL,
	"description" text,
	"icon_key" text UNIQUE,
	"is_automatic" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "blocks" (
	"id" serial PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"block_user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "blocks_pair_uq" UNIQUE("user_id","block_user_id"),
	CONSTRAINT "blocks_not_self_chk" CHECK ("user_id" <> "block_user_id")
);
--> statement-breakpoint
CREATE TABLE "followers" (
	"id" serial PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"follows_user_id" uuid NOT NULL,
	"notifications" "follow_notifications" DEFAULT 'all'::"follow_notifications" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "followers_pair_uq" UNIQUE("user_id","follows_user_id"),
	CONSTRAINT "followers_not_self_chk" CHECK ("user_id" <> "follows_user_id")
);
--> statement-breakpoint
CREATE TABLE "user_badge" (
	"user_id" uuid,
	"badge_id" integer,
	"awarded_by" uuid,
	"awarded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_badge_pkey" PRIMARY KEY("user_id","badge_id")
);
--> statement-breakpoint
CREATE TABLE "user_preferences" (
	"user_id" uuid PRIMARY KEY,
	"muted" boolean DEFAULT false NOT NULL,
	"muted_until" timestamp with time zone,
	"colour_scheme" "colour_scheme" DEFAULT 'slate'::"colour_scheme" NOT NULL,
	"theme_mode" "theme_mode" DEFAULT 'system'::"theme_mode" NOT NULL,
	"motion_pref" "motion_pref" DEFAULT 'system'::"motion_pref" NOT NULL,
	"font_size" "font_size" DEFAULT 'regular'::"font_size" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "user_profile" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL UNIQUE,
	"role" "user_role" DEFAULT 'member'::"user_role" NOT NULL,
	"username" varchar(60) NOT NULL UNIQUE,
	"bio" text,
	"region" varchar(80),
	"avatar_key" text,
	"avatar_small_key" text,
	"expert_title" varchar(120),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "invitation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"email" varchar NOT NULL,
	"type" "member_type" DEFAULT 'citizen'::"member_type" NOT NULL,
	"token_hash" varchar(64) NOT NULL UNIQUE,
	"waitlist_user_id" uuid,
	"invited_by_id" uuid,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "waitlist_user" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"email" varchar NOT NULL UNIQUE,
	"type" "member_type" DEFAULT 'citizen'::"member_type" NOT NULL,
	"status" "waitlist_status" DEFAULT 'signed_up'::"waitlist_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "comment_post_created_idx" ON "comment" ("post_id","created_at","id");--> statement-breakpoint
CREATE INDEX "comment_parent_idx" ON "comment" ("parent_id");--> statement-breakpoint
CREATE INDEX "comment_author_idx" ON "comment" ("author_id");--> statement-breakpoint
CREATE INDEX "comment_hashtag_hashtag_idx" ON "comment_hashtag" ("hashtag_id");--> statement-breakpoint
CREATE INDEX "comment_mentions_comment_idx" ON "comment_mentions" ("comment_id");--> statement-breakpoint
CREATE INDEX "hashtag_label_trgm_idx" ON "hashtag" USING gin ("label" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "media_post_idx" ON "media" ("post_id");--> statement-breakpoint
CREATE INDEX "media_comment_idx" ON "media" ("comment_id");--> statement-breakpoint
CREATE INDEX "media_kind_created_idx" ON "media" ("kind","created_at");--> statement-breakpoint
CREATE INDEX "post_feed_idx" ON "post" ("status","created_at","id");--> statement-breakpoint
CREATE INDEX "post_category_feed_idx" ON "post" ("category_id","status","created_at","id");--> statement-breakpoint
CREATE INDEX "post_author_idx" ON "post" ("author_id");--> statement-breakpoint
CREATE INDEX "post_help_needed_idx" ON "post" ("help_needed","resolved","id");--> statement-breakpoint
CREATE INDEX "post_hashtag_hashtag_idx" ON "post_hashtag" ("hashtag_id");--> statement-breakpoint
CREATE INDEX "post_mentions_post_idx" ON "post_mentions" ("post_id");--> statement-breakpoint
CREATE INDEX "reaction_post_idx" ON "reaction" ("post_id");--> statement-breakpoint
CREATE INDEX "reaction_comment_idx" ON "reaction" ("comment_id");--> statement-breakpoint
CREATE INDEX "moderation_log_target_idx" ON "moderation_log" ("target_type","target_id");--> statement-breakpoint
CREATE INDEX "report_queue_idx" ON "report" ("status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "report_reporter_post_uq" ON "report" ("reporter_id","post_id") WHERE "post_id" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "report_reporter_comment_uq" ON "report" ("reporter_id","comment_id") WHERE "comment_id" is not null;--> statement-breakpoint
CREATE INDEX "blocks_blocked_idx" ON "blocks" ("block_user_id");--> statement-breakpoint
CREATE INDEX "followers_follows_idx" ON "followers" ("follows_user_id");--> statement-breakpoint
CREATE INDEX "invitation_email_idx" ON "invitation" ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "invitation_active_email_idx" ON "invitation" ("email") WHERE "used_at" IS NULL AND "revoked_at" IS NULL;--> statement-breakpoint
ALTER TABLE "comment" ADD CONSTRAINT "comment_post_id_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "post"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "comment" ADD CONSTRAINT "comment_parent_id_comment_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "comment"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "comment" ADD CONSTRAINT "comment_author_id_user_profile_user_id_fkey" FOREIGN KEY ("author_id") REFERENCES "user_profile"("user_id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "comment_hashtag" ADD CONSTRAINT "comment_hashtag_comment_id_comment_id_fkey" FOREIGN KEY ("comment_id") REFERENCES "comment"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "comment_hashtag" ADD CONSTRAINT "comment_hashtag_hashtag_id_hashtag_id_fkey" FOREIGN KEY ("hashtag_id") REFERENCES "hashtag"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "comment_mentions" ADD CONSTRAINT "comment_mentions_user_id_user_profile_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profile"("user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "comment_mentions" ADD CONSTRAINT "comment_mentions_comment_id_comment_id_fkey" FOREIGN KEY ("comment_id") REFERENCES "comment"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_uploader_id_user_profile_user_id_fkey" FOREIGN KEY ("uploader_id") REFERENCES "user_profile"("user_id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_post_id_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "post"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_comment_id_comment_id_fkey" FOREIGN KEY ("comment_id") REFERENCES "comment"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "post" ADD CONSTRAINT "post_author_id_user_profile_user_id_fkey" FOREIGN KEY ("author_id") REFERENCES "user_profile"("user_id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "post" ADD CONSTRAINT "post_category_id_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "category"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "post_hashtag" ADD CONSTRAINT "post_hashtag_post_id_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "post"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "post_hashtag" ADD CONSTRAINT "post_hashtag_hashtag_id_hashtag_id_fkey" FOREIGN KEY ("hashtag_id") REFERENCES "hashtag"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "post_mentions" ADD CONSTRAINT "post_mentions_user_id_user_profile_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profile"("user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "post_mentions" ADD CONSTRAINT "post_mentions_post_id_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "post"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "reaction" ADD CONSTRAINT "reaction_user_id_user_profile_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profile"("user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "reaction" ADD CONSTRAINT "reaction_post_id_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "post"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "reaction" ADD CONSTRAINT "reaction_comment_id_comment_id_fkey" FOREIGN KEY ("comment_id") REFERENCES "comment"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "moderation_log" ADD CONSTRAINT "moderation_log_actor_id_user_profile_user_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "user_profile"("user_id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "moderation_log" ADD CONSTRAINT "moderation_log_report_id_report_id_fkey" FOREIGN KEY ("report_id") REFERENCES "report"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "report" ADD CONSTRAINT "report_reporter_id_user_profile_user_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "user_profile"("user_id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "report" ADD CONSTRAINT "report_post_id_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "post"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "report" ADD CONSTRAINT "report_comment_id_comment_id_fkey" FOREIGN KEY ("comment_id") REFERENCES "comment"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "report" ADD CONSTRAINT "report_resolved_by_user_profile_user_id_fkey" FOREIGN KEY ("resolved_by") REFERENCES "user_profile"("user_id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "blocks" ADD CONSTRAINT "blocks_user_id_user_profile_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profile"("user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "blocks" ADD CONSTRAINT "blocks_block_user_id_user_profile_user_id_fkey" FOREIGN KEY ("block_user_id") REFERENCES "user_profile"("user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "followers" ADD CONSTRAINT "followers_user_id_user_profile_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profile"("user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "followers" ADD CONSTRAINT "followers_follows_user_id_user_profile_user_id_fkey" FOREIGN KEY ("follows_user_id") REFERENCES "user_profile"("user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_badge" ADD CONSTRAINT "user_badge_user_id_user_profile_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profile"("user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_badge" ADD CONSTRAINT "user_badge_badge_id_badge_id_fkey" FOREIGN KEY ("badge_id") REFERENCES "badge"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_badge" ADD CONSTRAINT "user_badge_awarded_by_user_profile_user_id_fkey" FOREIGN KEY ("awarded_by") REFERENCES "user_profile"("user_id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_user_id_user_profile_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_profile"("user_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_profile" ADD CONSTRAINT "user_profile_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "neon_auth"."user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "invitation" ADD CONSTRAINT "invitation_waitlist_user_id_waitlist_user_id_fkey" FOREIGN KEY ("waitlist_user_id") REFERENCES "waitlist_user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "invitation" ADD CONSTRAINT "invitation_invited_by_id_user_profile_user_id_fkey" FOREIGN KEY ("invited_by_id") REFERENCES "user_profile"("user_id") ON DELETE SET NULL;
