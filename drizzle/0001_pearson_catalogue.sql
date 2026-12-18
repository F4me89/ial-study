ALTER TABLE `files` ADD `source_url` text;--> statement-breakpoint
ALTER TABLE `questions` ADD `answer_page_start` integer;--> statement-breakpoint
ALTER TABLE `questions` ADD `answer_page_end` integer;--> statement-breakpoint
ALTER TABLE `questions` ADD `er_page_start` integer;--> statement-breakpoint
ALTER TABLE `questions` ADD `er_page_end` integer;--> statement-breakpoint
ALTER TABLE `resources` ADD `catalogue_key` text;--> statement-breakpoint
CREATE UNIQUE INDEX `resources_catalogue_key` ON `resources` (`catalogue_key`);