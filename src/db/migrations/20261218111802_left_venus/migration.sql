ALTER TABLE "waitlist_user" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "waitlist_user" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
DROP TYPE "waitlist_status";--> statement-breakpoint
CREATE TYPE "waitlist_status" AS ENUM('signed_up', 'invite_sent', 'rejected');--> statement-breakpoint
ALTER TABLE "waitlist_user" ALTER COLUMN "status" SET DATA TYPE "waitlist_status" USING "status"::"waitlist_status";--> statement-breakpoint
ALTER TABLE "waitlist_user" ALTER COLUMN "status" SET DEFAULT 'signed_up'::"waitlist_status";