CREATE TABLE `batches` (
	`id` integer PRIMARY KEY,
	`group_id` integer NOT NULL,
	`user_id` integer NOT NULL,
	`counter` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`type` text NOT NULL,
	CONSTRAINT `fk_batches_group_id_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`),
	CONSTRAINT `batches_group_user_fk` FOREIGN KEY (`group_id`,`user_id`) REFERENCES `users`(`group_id`,`id`),
	CONSTRAINT `batches_group_id_uq` UNIQUE(`group_id`,`id`),
	CONSTRAINT `batches_group_counter_uq` UNIQUE(`group_id`,`counter`)
);
--> statement-breakpoint
CREATE TABLE `budgetcategories` (
	`id` integer PRIMARY KEY,
	`group_id` integer NOT NULL,
	`budget_id` integer NOT NULL,
	`category_id` integer NOT NULL,
	CONSTRAINT `fk_budgetcategories_group_id_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`),
	CONSTRAINT `budgetcategories_group_budget_fk` FOREIGN KEY (`group_id`,`budget_id`) REFERENCES `budgets`(`group_id`,`id`),
	CONSTRAINT `budgetcategories_group_category_fk` FOREIGN KEY (`group_id`,`category_id`) REFERENCES `categories`(`group_id`,`id`),
	CONSTRAINT `budgetcategories_group_id_category_uq` UNIQUE(`group_id`,`id`,`category_id`),
	CONSTRAINT `budgetcategories_group_budget_category_uq` UNIQUE(`group_id`,`budget_id`,`category_id`)
);
--> statement-breakpoint
CREATE TABLE `budgetdates` (
	`group_id` integer NOT NULL,
	`budget_id` integer NOT NULL,
	`date` text NOT NULL,
	CONSTRAINT `fk_budgetdates_group_id_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`),
	CONSTRAINT `budgetdates_group_budget_fk` FOREIGN KEY (`group_id`,`budget_id`) REFERENCES `budgets`(`group_id`,`id`),
	CONSTRAINT `budgetdates_group_date_uq` UNIQUE(`group_id`,`date`),
	CONSTRAINT `budgetdates_group_budget_date_uq` UNIQUE(`group_id`,`budget_id`,`date`),
	CONSTRAINT "date_valid" CHECK(
      "date" GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]' 
      AND date("date") IS "date"
    )
);
--> statement-breakpoint
CREATE TABLE `budgets` (
	`id` integer PRIMARY KEY,
	`group_id` integer NOT NULL,
	`reference` text NOT NULL CONSTRAINT `budgets_reference_uq` UNIQUE,
	`name` text NOT NULL,
	CONSTRAINT `fk_budgets_group_id_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`),
	CONSTRAINT `budgets_group_id_uq` UNIQUE(`group_id`,`id`),
	CONSTRAINT `budgets_group_name_uq` UNIQUE(`group_id`,`name`)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` integer PRIMARY KEY,
	`group_id` integer NOT NULL,
	`name` text NOT NULL,
	`type` text NOT NULL,
	CONSTRAINT `fk_categories_group_id_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`),
	CONSTRAINT `categories_group_id_uq` UNIQUE(`group_id`,`id`),
	CONSTRAINT `categories_group_id_type_uq` UNIQUE(`group_id`,`id`,`type`),
	CONSTRAINT `categories_group_name_uq` UNIQUE(`group_id`,`name`)
);
--> statement-breakpoint
CREATE TABLE `categorypatterns` (
	`id` integer PRIMARY KEY,
	`group_id` integer NOT NULL,
	`pattern` text NOT NULL,
	`category_id` integer NOT NULL,
	CONSTRAINT `fk_categorypatterns_group_id_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`),
	CONSTRAINT `categorypatterns_group_category_fk` FOREIGN KEY (`group_id`,`category_id`) REFERENCES `categories`(`group_id`,`id`) ON DELETE CASCADE,
	CONSTRAINT `categorypatterns_group_pattern_uq` UNIQUE(`group_id`,`pattern`)
);
--> statement-breakpoint
CREATE TABLE `estimatebudgetplans` (
	`id` integer PRIMARY KEY,
	`group_id` integer NOT NULL,
	`budget_category_id` integer NOT NULL,
	`category_id` integer NOT NULL,
	`category_type` text DEFAULT 'estimate' NOT NULL,
	`period` text NOT NULL,
	`expected_amount` integer NOT NULL,
	CONSTRAINT `fk_estimatebudgetplans_group_id_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`),
	CONSTRAINT `estimatebudgetplans_group_budgetcategory_category_fk` FOREIGN KEY (`group_id`,`budget_category_id`,`category_id`) REFERENCES `budgetcategories`(`group_id`,`id`,`category_id`),
	CONSTRAINT `estimatebudgetplans_group_category_category_type_fk` FOREIGN KEY (`group_id`,`category_id`,`category_type`) REFERENCES `categories`(`group_id`,`id`,`type`),
	CONSTRAINT "estimatebudgetplans_category_type_check" CHECK("category_type" = 'estimate')
);
--> statement-breakpoint
CREATE TABLE `fileformats` (
	`id` integer PRIMARY KEY,
	`group_id` integer NOT NULL,
	`name` text NOT NULL,
	`skip_rows` integer NOT NULL,
	`date_index` integer NOT NULL,
	`summary_index` integer NOT NULL,
	`amount_index` integer NOT NULL,
	`date_format` text NOT NULL,
	`positive_is_spending` integer NOT NULL,
	CONSTRAINT `fk_fileformats_group_id_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`),
	CONSTRAINT `fileformats_group_id_uq` UNIQUE(`group_id`,`id`),
	CONSTRAINT `fileformats_group_name_uq` UNIQUE(`group_id`,`name`)
);
--> statement-breakpoint
CREATE TABLE `groups` (
	`id` integer PRIMARY KEY
);
--> statement-breakpoint
CREATE TABLE `invites` (
	`id` integer PRIMARY KEY,
	`group_id` integer NOT NULL,
	`email_to_invite` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	CONSTRAINT `fk_invites_group_id_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`),
	CONSTRAINT `invites_group_user_uq` UNIQUE(`group_id`,`email_to_invite`)
);
--> statement-breakpoint
CREATE TABLE `residualbudgetplans` (
	`id` integer PRIMARY KEY,
	`group_id` integer NOT NULL,
	`budget_category_id` integer NOT NULL,
	`category_id` integer NOT NULL,
	`category_type` text DEFAULT 'residual' NOT NULL,
	`period` text NOT NULL,
	`target_mode` text,
	`target_value` integer NOT NULL,
	`rank` integer NOT NULL,
	CONSTRAINT `fk_residualbudgetplans_group_id_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`),
	CONSTRAINT `residualbudgetplans_group_budgetcategory_category_fk` FOREIGN KEY (`group_id`,`budget_category_id`,`category_id`) REFERENCES `budgetcategories`(`group_id`,`id`,`category_id`),
	CONSTRAINT `residualbudgetplans_group_category_category_type_fk` FOREIGN KEY (`group_id`,`category_id`,`category_type`) REFERENCES `categories`(`group_id`,`id`,`type`),
	CONSTRAINT "residualbudgetplans_category_type_check" CHECK("category_type" = 'residual')
);
--> statement-breakpoint
CREATE TABLE `sources` (
	`id` integer PRIMARY KEY,
	`group_id` integer NOT NULL,
	`name` text NOT NULL,
	`archived` integer DEFAULT false NOT NULL,
	`owner_id` integer NOT NULL,
	`file_format_id` integer,
	CONSTRAINT `fk_sources_group_id_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`),
	CONSTRAINT `sources_group_owner_fk` FOREIGN KEY (`group_id`,`owner_id`) REFERENCES `users`(`group_id`,`id`),
	CONSTRAINT `sources_group_fileformat_fk` FOREIGN KEY (`group_id`,`file_format_id`) REFERENCES `fileformats`(`group_id`,`id`) ON DELETE SET NULL,
	CONSTRAINT `sources_group_id_uq` UNIQUE(`group_id`,`id`),
	CONSTRAINT `sources_group_name_uq` UNIQUE(`group_id`,`name`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` integer PRIMARY KEY,
	`group_id` integer NOT NULL,
	`date` text NOT NULL,
	`amount` integer NOT NULL,
	`summary` text,
	`budget_id` integer NOT NULL,
	`category_id` integer NOT NULL,
	`source_id` integer NOT NULL,
	`batch_id` integer NOT NULL,
	CONSTRAINT `fk_transactions_group_id_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`),
	CONSTRAINT `transactions_group_source_fk` FOREIGN KEY (`group_id`,`source_id`) REFERENCES `sources`(`group_id`,`id`),
	CONSTRAINT `transactions_group_batch_fk` FOREIGN KEY (`group_id`,`batch_id`) REFERENCES `batches`(`group_id`,`id`),
	CONSTRAINT `transactions_group_budget_category_fk` FOREIGN KEY (`group_id`,`budget_id`,`category_id`) REFERENCES `budgetcategories`(`group_id`,`budget_id`,`category_id`),
	CONSTRAINT `transactions_group_budget_date_fk` FOREIGN KEY (`group_id`,`budget_id`,`date`) REFERENCES `budgetdates`(`group_id`,`budget_id`,`date`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY,
	`group_id` integer NOT NULL,
	`subject` text NOT NULL UNIQUE,
	`email` text NOT NULL UNIQUE,
	`first_name` text NOT NULL,
	`last_name` text NOT NULL,
	CONSTRAINT `fk_users_group_id_groups_id_fk` FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`),
	CONSTRAINT `users_group_id_uq` UNIQUE(`group_id`,`id`)
);
--> statement-breakpoint
CREATE INDEX `invites_email_idx` ON `invites` (`email_to_invite`);