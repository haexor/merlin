CREATE TABLE `e933103587a1b3db87b30dc2f1fa78daad203e5a1c054169be860e5f06acf186__merlin__attempts` (
	`id` text PRIMARY KEY NOT NULL,
	`task_type_id` text NOT NULL,
	`task_seed` integer NOT NULL,
	`unit_id` text NOT NULL,
	`area_id` text NOT NULL,
	`phase` text NOT NULL,
	`help_level` integer NOT NULL,
	`outcome` text NOT NULL,
	`answer_json` text NOT NULL,
	`first_error_line` integer,
	`error_kind` text,
	`submission_no` integer NOT NULL,
	`attempted_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `e933103587a1b3db87b30dc2f1fa78daad203e5a1c054169be860e5f06acf186__merlin__sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`day` text NOT NULL,
	`goal` text NOT NULL,
	`started_at` integer NOT NULL,
	`goal_reached_at` integer
);
--> statement-breakpoint
CREATE TABLE `e933103587a1b3db87b30dc2f1fa78daad203e5a1c054169be860e5f06acf186__merlin__settings` (
	`id` text PRIMARY KEY NOT NULL,
	`animations_enabled` integer DEFAULT true NOT NULL,
	`default_daily_goal` text DEFAULT 'one_unit' NOT NULL,
	`repetition_intervals_json` text
);
--> statement-breakpoint
CREATE TABLE `e933103587a1b3db87b30dc2f1fa78daad203e5a1c054169be860e5f06acf186__merlin__star_awards` (
	`id` text PRIMARY KEY NOT NULL,
	`area_id` text NOT NULL,
	`star` integer NOT NULL,
	`earned_at` integer NOT NULL,
	`evidence_attempt_id` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `e933103587a1b3db87b30dc2f1fa78daad203e5a1c054169be860e5f06acf186__merlin__unit_runs` (
	`unit_id` text PRIMARY KEY NOT NULL,
	`phase_index` integer NOT NULL,
	`step_index` integer NOT NULL,
	`draft_json` text NOT NULL,
	`updated_at` integer NOT NULL
);
