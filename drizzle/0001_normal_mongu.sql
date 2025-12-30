CREATE TABLE `agent_executions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`agentId` int NOT NULL,
	`workflowExecutionId` int,
	`userId` int NOT NULL,
	`phase` enum('execute','observe','validate','conform') NOT NULL,
	`status` enum('pending','running','completed','failed','stopped') NOT NULL DEFAULT 'pending',
	`input` json,
	`output` json,
	`observations` json,
	`validationResult` json,
	`error` text,
	`tokensUsed` int,
	`confidence` float,
	`modelUsed` varchar(255),
	`startedAt` timestamp,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `agent_executions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `agent_rag_contexts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`agentId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`sourceType` enum('document','url','text','file') NOT NULL,
	`sourceUrl` text,
	`content` text,
	`metadata` json,
	`isProcessed` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `agent_rag_contexts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `agents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`role` text NOT NULL,
	`description` text,
	`modelPolicy` varchar(100) NOT NULL,
	`defaultModel` varchar(255),
	`systemPrompt` text,
	`config` json,
	`inputs` json,
	`outputs` json,
	`stopConditions` json,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `agents_id` PRIMARY KEY(`id`),
	CONSTRAINT `agents_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `brand_safety_rules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`ruleType` enum('tone','brand','reputation','compliance') NOT NULL,
	`criteria` json,
	`threshold` float NOT NULL DEFAULT 0.7,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `brand_safety_rules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `creative_assets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`agentExecutionId` int,
	`name` varchar(255),
	`assetType` enum('image','video','audio','text') NOT NULL,
	`url` text NOT NULL,
	`thumbnailUrl` text,
	`prompt` text,
	`modelUsed` varchar(255),
	`metadata` json,
	`validationStatus` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`brandSafetyScore` float,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `creative_assets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `prompt_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`template` text NOT NULL,
	`variables` json,
	`category` varchar(100),
	`isPublic` boolean NOT NULL DEFAULT false,
	`usageCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `prompt_templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `telemetry_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`agentId` int,
	`workflowExecutionId` int,
	`eventType` varchar(100) NOT NULL,
	`eventData` json,
	`severity` enum('info','warning','error','critical') NOT NULL DEFAULT 'info',
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `telemetry_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vector_embeddings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ragContextId` int NOT NULL,
	`chunkIndex` int NOT NULL,
	`chunkText` text NOT NULL,
	`embedding` json,
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `vector_embeddings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `workflow_executions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`workflowId` int NOT NULL,
	`userId` int NOT NULL,
	`status` enum('pending','running','completed','failed','cancelled') NOT NULL DEFAULT 'pending',
	`input` json,
	`output` json,
	`error` text,
	`startedAt` timestamp,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `workflow_executions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `workflows` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`systemPrompt` text,
	`objective` text,
	`channels` json,
	`nodes` json,
	`edges` json,
	`status` enum('draft','active','paused','archived') NOT NULL DEFAULT 'draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `workflows_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `agentId_idx` ON `agent_executions` (`agentId`);--> statement-breakpoint
CREATE INDEX `workflowExecutionId_idx` ON `agent_executions` (`workflowExecutionId`);--> statement-breakpoint
CREATE INDEX `userId_idx` ON `agent_executions` (`userId`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `agent_executions` (`status`);--> statement-breakpoint
CREATE INDEX `agentId_idx` ON `agent_rag_contexts` (`agentId`);--> statement-breakpoint
CREATE INDEX `userId_idx` ON `agents` (`userId`);--> statement-breakpoint
CREATE INDEX `slug_idx` ON `agents` (`slug`);--> statement-breakpoint
CREATE INDEX `userId_idx` ON `brand_safety_rules` (`userId`);--> statement-breakpoint
CREATE INDEX `ruleType_idx` ON `brand_safety_rules` (`ruleType`);--> statement-breakpoint
CREATE INDEX `userId_idx` ON `creative_assets` (`userId`);--> statement-breakpoint
CREATE INDEX `agentExecutionId_idx` ON `creative_assets` (`agentExecutionId`);--> statement-breakpoint
CREATE INDEX `validationStatus_idx` ON `creative_assets` (`validationStatus`);--> statement-breakpoint
CREATE INDEX `userId_idx` ON `prompt_templates` (`userId`);--> statement-breakpoint
CREATE INDEX `category_idx` ON `prompt_templates` (`category`);--> statement-breakpoint
CREATE INDEX `userId_idx` ON `telemetry_events` (`userId`);--> statement-breakpoint
CREATE INDEX `agentId_idx` ON `telemetry_events` (`agentId`);--> statement-breakpoint
CREATE INDEX `workflowExecutionId_idx` ON `telemetry_events` (`workflowExecutionId`);--> statement-breakpoint
CREATE INDEX `timestamp_idx` ON `telemetry_events` (`timestamp`);--> statement-breakpoint
CREATE INDEX `ragContextId_idx` ON `vector_embeddings` (`ragContextId`);--> statement-breakpoint
CREATE INDEX `workflowId_idx` ON `workflow_executions` (`workflowId`);--> statement-breakpoint
CREATE INDEX `userId_idx` ON `workflow_executions` (`userId`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `workflow_executions` (`status`);--> statement-breakpoint
CREATE INDEX `userId_idx` ON `workflows` (`userId`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `workflows` (`status`);