import { eq, desc, and } from "drizzle-orm";
import { getDb } from "./db";
import {
  agents,
  workflows,
  workflowExecutions,
  agentExecutions,
  promptTemplates,
  brandSafetyRules,
  creativeAssets,
  telemetryEvents,
  type Agent,
  type InsertAgent,
  type Workflow,
  type InsertWorkflow,
  type PromptTemplate,
  type InsertPromptTemplate,
  type BrandSafetyRule,
  type InsertBrandSafetyRule,
  type CreativeAsset,
  type InsertCreativeAsset,
} from "../drizzle/schema";

/**
 * Database Helpers for Agents, Workflows, and Related Entities
 */

// ============================================================================
// AGENTS
// ============================================================================

export async function createAgent(userId: number, data: Omit<InsertAgent, "userId">): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(agents).values({
    ...data,
    userId,
  });

  return result[0].insertId;
}

export async function getAgentById(agentId: number): Promise<Agent | undefined> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(agents).where(eq(agents.id, agentId)).limit(1);
  return result[0];
}

export async function getAgentsByUser(userId: number): Promise<Agent[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.select().from(agents).where(eq(agents.userId, userId)).orderBy(desc(agents.createdAt));
}

export async function updateAgent(agentId: number, data: Partial<InsertAgent>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(agents).set(data).where(eq(agents.id, agentId));
}

export async function deleteAgent(agentId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(agents).where(eq(agents.id, agentId));
}

// ============================================================================
// WORKFLOWS
// ============================================================================

export async function createWorkflow(userId: number, data: Omit<InsertWorkflow, "userId">): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(workflows).values({
    ...data,
    userId,
  });

  return result[0].insertId;
}

export async function getWorkflowById(workflowId: number): Promise<Workflow | undefined> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(workflows).where(eq(workflows.id, workflowId)).limit(1);
  return result[0];
}

export async function getWorkflowsByUser(userId: number): Promise<Workflow[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.select().from(workflows).where(eq(workflows.userId, userId)).orderBy(desc(workflows.createdAt));
}

export async function updateWorkflow(workflowId: number, data: Partial<InsertWorkflow>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(workflows).set(data).where(eq(workflows.id, workflowId));
}

export async function deleteWorkflow(workflowId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(workflows).where(eq(workflows.id, workflowId));
}

// ============================================================================
// WORKFLOW EXECUTIONS
// ============================================================================

export async function getWorkflowExecutions(workflowId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(workflowExecutions)
    .where(eq(workflowExecutions.workflowId, workflowId))
    .orderBy(desc(workflowExecutions.createdAt))
    .limit(limit);
}

export async function getWorkflowExecutionById(executionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(workflowExecutions)
    .where(eq(workflowExecutions.id, executionId))
    .limit(1);

  return result[0];
}

// ============================================================================
// AGENT EXECUTIONS
// ============================================================================

export async function getAgentExecutions(agentId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(agentExecutions)
    .where(eq(agentExecutions.agentId, agentId))
    .orderBy(desc(agentExecutions.createdAt))
    .limit(limit);
}

export async function getAgentExecutionsByWorkflow(workflowExecutionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(agentExecutions)
    .where(eq(agentExecutions.workflowExecutionId, workflowExecutionId))
    .orderBy(agentExecutions.createdAt);
}

// ============================================================================
// PROMPT TEMPLATES
// ============================================================================

export async function createPromptTemplate(userId: number, data: Omit<InsertPromptTemplate, "userId">): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(promptTemplates).values({
    ...data,
    userId,
  });

  return result[0].insertId;
}

export async function getPromptTemplates(userId: number): Promise<PromptTemplate[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(promptTemplates)
    .where(eq(promptTemplates.userId, userId))
    .orderBy(desc(promptTemplates.createdAt));
}

export async function getPublicPromptTemplates(): Promise<PromptTemplate[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(promptTemplates)
    .where(eq(promptTemplates.isPublic, true))
    .orderBy(desc(promptTemplates.usageCount));
}

export async function updatePromptTemplate(templateId: number, data: Partial<InsertPromptTemplate>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(promptTemplates).set(data).where(eq(promptTemplates.id, templateId));
}

export async function incrementPromptTemplateUsage(templateId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const template = await db.select().from(promptTemplates).where(eq(promptTemplates.id, templateId)).limit(1);
  if (template[0]) {
    await db
      .update(promptTemplates)
      .set({ usageCount: (template[0].usageCount || 0) + 1 })
      .where(eq(promptTemplates.id, templateId));
  }
}

// ============================================================================
// BRAND SAFETY RULES
// ============================================================================

export async function createBrandSafetyRule(userId: number, data: Omit<InsertBrandSafetyRule, "userId">): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(brandSafetyRules).values({
    ...data,
    userId,
  });

  return result[0].insertId;
}

export async function getBrandSafetyRules(userId: number): Promise<BrandSafetyRule[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(brandSafetyRules)
    .where(eq(brandSafetyRules.userId, userId))
    .orderBy(desc(brandSafetyRules.createdAt));
}

export async function getActiveBrandSafetyRules(userId: number): Promise<BrandSafetyRule[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(brandSafetyRules)
    .where(and(eq(brandSafetyRules.userId, userId), eq(brandSafetyRules.isActive, true)));
}

export async function updateBrandSafetyRule(ruleId: number, data: Partial<InsertBrandSafetyRule>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(brandSafetyRules).set(data).where(eq(brandSafetyRules.id, ruleId));
}

// ============================================================================
// CREATIVE ASSETS
// ============================================================================

export async function createCreativeAsset(userId: number, data: Omit<InsertCreativeAsset, "userId">): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(creativeAssets).values({
    ...data,
    userId,
  });

  return result[0].insertId;
}

export async function getCreativeAssets(userId: number, limit: number = 50): Promise<CreativeAsset[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(creativeAssets)
    .where(eq(creativeAssets.userId, userId))
    .orderBy(desc(creativeAssets.createdAt))
    .limit(limit);
}

export async function getCreativeAssetsByAgent(agentExecutionId: number): Promise<CreativeAsset[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(creativeAssets)
    .where(eq(creativeAssets.agentExecutionId, agentExecutionId))
    .orderBy(desc(creativeAssets.createdAt));
}

export async function updateCreativeAsset(assetId: number, data: Partial<InsertCreativeAsset>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(creativeAssets).set(data).where(eq(creativeAssets.id, assetId));
}

// ============================================================================
// TELEMETRY
// ============================================================================

export async function getTelemetryEvents(userId: number, limit: number = 100) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(telemetryEvents)
    .where(eq(telemetryEvents.userId, userId))
    .orderBy(desc(telemetryEvents.timestamp))
    .limit(limit);
}

export async function getTelemetryEventsByAgent(agentId: number, limit: number = 100) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(telemetryEvents)
    .where(eq(telemetryEvents.agentId, agentId))
    .orderBy(desc(telemetryEvents.timestamp))
    .limit(limit);
}

export async function getTelemetryEventsByWorkflow(workflowExecutionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(telemetryEvents)
    .where(eq(telemetryEvents.workflowExecutionId, workflowExecutionId))
    .orderBy(telemetryEvents.timestamp);
}
