import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, float, boolean, index } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Agent definitions - autonomous specialized agents with configurable models and prompts
 */
export const agents = mysqlTable("agents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  role: text("role").notNull(), // e.g., "Autonomous Community Manager"
  description: text("description"),
  modelPolicy: varchar("modelPolicy", { length: 100 }).notNull(), // e.g., "fast-text", "multimodal"
  defaultModel: varchar("defaultModel", { length: 255 }), // e.g., "anthropic/claude-3.5-sonnet"
  systemPrompt: text("systemPrompt"), // Agent's system instruction
  config: json("config").$type<{
    temperature?: number;
    maxTokens?: number;
    topP?: number;
    stopSequences?: string[];
    responseSchema?: Record<string, unknown>;
  }>(),
  inputs: json("inputs").$type<string[]>(), // Expected input fields
  outputs: json("outputs").$type<string[]>(), // Expected output fields
  stopConditions: json("stopConditions").$type<string[]>(), // Conditions to stop execution
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("userId_idx").on(table.userId),
  slugIdx: index("slug_idx").on(table.slug),
}));

export type Agent = typeof agents.$inferSelect;
export type InsertAgent = typeof agents.$inferInsert;

/**
 * Agent RAG contexts - personalized knowledge base per agent
 */
export const agentRagContexts = mysqlTable("agent_rag_contexts", {
  id: int("id").autoincrement().primaryKey(),
  agentId: int("agentId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  sourceType: mysqlEnum("sourceType", ["document", "url", "text", "file"]).notNull(),
  sourceUrl: text("sourceUrl"), // S3 URL or external URL
  content: text("content"), // Raw text content
  metadata: json("metadata").$type<{
    filename?: string;
    mimeType?: string;
    size?: number;
    pageCount?: number;
  }>(),
  isProcessed: boolean("isProcessed").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  agentIdIdx: index("agentId_idx").on(table.agentId),
}));

export type AgentRagContext = typeof agentRagContexts.$inferSelect;
export type InsertAgentRagContext = typeof agentRagContexts.$inferInsert;

/**
 * Vector embeddings for RAG semantic search
 */
export const vectorEmbeddings = mysqlTable("vector_embeddings", {
  id: int("id").autoincrement().primaryKey(),
  ragContextId: int("ragContextId").notNull(),
  chunkIndex: int("chunkIndex").notNull(),
  chunkText: text("chunkText").notNull(),
  embedding: json("embedding").$type<number[]>(), // Vector embedding (stored as JSON array)
  metadata: json("metadata").$type<{
    startPos?: number;
    endPos?: number;
    pageNumber?: number;
  }>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  ragContextIdIdx: index("ragContextId_idx").on(table.ragContextId),
}));

export type VectorEmbedding = typeof vectorEmbeddings.$inferSelect;
export type InsertVectorEmbedding = typeof vectorEmbeddings.$inferInsert;

/**
 * Prompt templates - reusable system prompts
 */
export const promptTemplates = mysqlTable("prompt_templates", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  template: text("template").notNull(),
  variables: json("variables").$type<string[]>(), // List of {{variable}} names
  category: varchar("category", { length: 100 }), // e.g., "marketing", "technical", "creative"
  isPublic: boolean("isPublic").default(false).notNull(),
  usageCount: int("usageCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("userId_idx").on(table.userId),
  categoryIdx: index("category_idx").on(table.category),
}));

export type PromptTemplate = typeof promptTemplates.$inferSelect;
export type InsertPromptTemplate = typeof promptTemplates.$inferInsert;

/**
 * Workflows - orchestrated sequences of agents
 */
export const workflows = mysqlTable("workflows", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  systemPrompt: text("systemPrompt"), // Global workflow instruction
  objective: text("objective"), // Marketing/business objective
  channels: json("channels").$type<string[]>(), // Target channels (e.g., ["social", "email", "blog"])
  nodes: json("nodes").$type<{
    id: string;
    type: "agent" | "condition" | "merge" | "split";
    agentId?: number;
    config?: Record<string, unknown>;
    position: { x: number; y: number };
  }[]>(),
  edges: json("edges").$type<{
    id: string;
    source: string;
    target: string;
    condition?: string;
  }[]>(),
  status: mysqlEnum("status", ["draft", "active", "paused", "archived"]).default("draft").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("userId_idx").on(table.userId),
  statusIdx: index("status_idx").on(table.status),
}));

export type Workflow = typeof workflows.$inferSelect;
export type InsertWorkflow = typeof workflows.$inferInsert;

/**
 * Workflow executions - runtime instances of workflows
 */
export const workflowExecutions = mysqlTable("workflow_executions", {
  id: int("id").autoincrement().primaryKey(),
  workflowId: int("workflowId").notNull(),
  userId: int("userId").notNull(),
  status: mysqlEnum("status", ["pending", "running", "completed", "failed", "cancelled"]).default("pending").notNull(),
  input: json("input").$type<Record<string, unknown>>(),
  output: json("output").$type<Record<string, unknown>>(),
  error: text("error"),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  workflowIdIdx: index("workflowId_idx").on(table.workflowId),
  userIdIdx: index("userId_idx").on(table.userId),
  statusIdx: index("status_idx").on(table.status),
}));

export type WorkflowExecution = typeof workflowExecutions.$inferSelect;
export type InsertWorkflowExecution = typeof workflowExecutions.$inferInsert;

/**
 * Agent executions - individual agent runs within workflows or standalone
 */
export const agentExecutions = mysqlTable("agent_executions", {
  id: int("id").autoincrement().primaryKey(),
  agentId: int("agentId").notNull(),
  workflowExecutionId: int("workflowExecutionId"), // Null if standalone
  userId: int("userId").notNull(),
  phase: mysqlEnum("phase", ["execute", "observe", "validate", "conform"]).notNull(),
  status: mysqlEnum("status", ["pending", "running", "completed", "failed", "stopped"]).default("pending").notNull(),
  input: json("input").$type<Record<string, unknown>>(),
  output: json("output").$type<Record<string, unknown>>(),
  observations: json("observations").$type<Record<string, unknown>>(),
  validationResult: json("validationResult").$type<{
    passed: boolean;
    score: number;
    issues: string[];
  }>(),
  error: text("error"),
  tokensUsed: int("tokensUsed"),
  confidence: float("confidence"),
  modelUsed: varchar("modelUsed", { length: 255 }),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  agentIdIdx: index("agentId_idx").on(table.agentId),
  workflowExecutionIdIdx: index("workflowExecutionId_idx").on(table.workflowExecutionId),
  userIdIdx: index("userId_idx").on(table.userId),
  statusIdx: index("status_idx").on(table.status),
}));

export type AgentExecution = typeof agentExecutions.$inferSelect;
export type InsertAgentExecution = typeof agentExecutions.$inferInsert;

/**
 * Creative assets - generated images, videos, and other media
 */
export const creativeAssets = mysqlTable("creative_assets", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  agentExecutionId: int("agentExecutionId"), // Link to agent that created it
  name: varchar("name", { length: 255 }),
  assetType: mysqlEnum("assetType", ["image", "video", "audio", "text"]).notNull(),
  url: text("url"), // S3 URL (nullable pour compatibilité)
  thumbnailUrl: text("thumbnailUrl"), // Thumbnail for videos
  prompt: text("prompt"),
  modelUsed: varchar("modelUsed", { length: 255 }),
  metadata: json("metadata").$type<{
    width?: number;
    height?: number;
    duration?: number;
    format?: string;
    seed?: number;
    style?: string;
  }>(),
  validationStatus: mysqlEnum("validationStatus", ["pending", "approved", "rejected"]).default("pending").notNull(),
  brandSafetyScore: float("brandSafetyScore"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("userId_idx").on(table.userId),
  agentExecutionIdIdx: index("agentExecutionId_idx").on(table.agentExecutionId),
  validationStatusIdx: index("validationStatus_idx").on(table.validationStatus),
}));

export type CreativeAsset = typeof creativeAssets.$inferSelect;
export type InsertCreativeAsset = typeof creativeAssets.$inferInsert;

/**
 * Brand safety rules - validation criteria
 */
export const brandSafetyRules = mysqlTable("brand_safety_rules", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  ruleType: mysqlEnum("ruleType", ["tone", "brand", "reputation", "compliance"]).notNull(),
  criteria: json("criteria").$type<{
    keywords?: string[];
    forbiddenTerms?: string[];
    requiredElements?: string[];
    toneGuidelines?: string;
    thresholds?: Record<string, number>;
  }>(),
  threshold: float("threshold").default(0.7).notNull(), // Minimum score to pass
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("userId_idx").on(table.userId),
  ruleTypeIdx: index("ruleType_idx").on(table.ruleType),
}));

export type BrandSafetyRule = typeof brandSafetyRules.$inferSelect;
export type InsertBrandSafetyRule = typeof brandSafetyRules.$inferInsert;

/**
 * Telemetry events - real-time monitoring data
 */
export const telemetryEvents = mysqlTable("telemetry_events", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  agentId: int("agentId"),
  workflowExecutionId: int("workflowExecutionId"),
  eventType: varchar("eventType", { length: 100 }).notNull(), // e.g., "agent_started", "validation_failed"
  eventData: json("eventData").$type<Record<string, unknown>>(),
  severity: mysqlEnum("severity", ["info", "warning", "error", "critical"]).default("info").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("userId_idx").on(table.userId),
  agentIdIdx: index("agentId_idx").on(table.agentId),
  workflowExecutionIdIdx: index("workflowExecutionId_idx").on(table.workflowExecutionId),
  timestampIdx: index("timestamp_idx").on(table.timestamp),
}));

export type TelemetryEvent = typeof telemetryEvents.$inferSelect;
export type InsertTelemetryEvent = typeof telemetryEvents.$inferInsert;
