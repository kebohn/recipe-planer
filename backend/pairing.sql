CREATE TABLE `devices` (
	`token` text PRIMARY KEY NOT NULL,
	`room` text NOT NULL,
	`expires` integer NOT NULL
);
