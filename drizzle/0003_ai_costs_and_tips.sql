CREATE TABLE `examiner_tips` (
	`question_id` text PRIMARY KEY NOT NULL,
	`tips` text NOT NULL,
	`model` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`question_id`) REFERENCES `questions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
ALTER TABLE `ai_usage` ADD `cache_write_1h_tokens` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `ai_usage` ADD `cost_usd` real;--> statement-breakpoint
ALTER TABLE `ai_usage` ADD `question_id` text;--> statement-breakpoint
ALTER TABLE `ai_usage` ADD `attempt_id` text;