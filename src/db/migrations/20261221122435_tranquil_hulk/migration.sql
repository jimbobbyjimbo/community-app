CREATE TABLE "rate_limit" (
	"key" varchar(64) PRIMARY KEY,
	"count" integer DEFAULT 1 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
