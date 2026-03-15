CREATE TABLE `assets` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`type` text,
	`balance` real NOT NULL,
	`currency` text DEFAULT 'USD',
	`created_at` integer
);
--> statement-breakpoint
CREATE TABLE `debits` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`amount` real NOT NULL,
	`due_date` integer,
	`category` text,
	`is_recurring` integer,
	`created_at` integer
);
