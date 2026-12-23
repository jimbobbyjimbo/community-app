ALTER TYPE "status" RENAME TO "media_status";--> statement-breakpoint
CREATE INDEX "media_orphan_created_idx" ON "media" ("created_at") WHERE "post_id" is null and "comment_id" is null;