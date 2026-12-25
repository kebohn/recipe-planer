CREATE TABLE `github_login` (
	`owner` integer PRIMARY KEY NOT NULL,
	`client` text NOT NULL,
	`secret` text NOT NULL,
	`room` text
);
