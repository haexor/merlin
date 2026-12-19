CREATE TABLE `e933103587a1b3db87b30dc2f1fa78daad203e5a1c054169be860e5f06acf186__merlin__plans` (
	`id` text PRIMARY KEY NOT NULL,
	`version` integer NOT NULL,
	`title` text NOT NULL,
	`origin` text NOT NULL,
	`sender_name` text,
	`sender_contact_id` text,
	`license` text NOT NULL,
	`date` text,
	`entries_json` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`for_class` integer NOT NULL,
	`archived_at` integer
);
--> statement-breakpoint
ALTER TABLE `e933103587a1b3db87b30dc2f1fa78daad203e5a1c054169be860e5f06acf186__merlin__settings` ADD `current_plan_id` text;--> statement-breakpoint
ALTER TABLE `e933103587a1b3db87b30dc2f1fa78daad203e5a1c054169be860e5f06acf186__merlin__settings` ADD `plan_choices_json` text;