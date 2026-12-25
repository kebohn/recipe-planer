CREATE TABLE `login_challenges` (
	`challenge` text PRIMARY KEY NOT NULL,
	`token` text NOT NULL,
	`kind` text NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `passkeys` (
	`id` text PRIMARY KEY NOT NULL,
	`room` text NOT NULL,
	`pub` text NOT NULL,
	`counter` integer NOT NULL
);
