import type {
  AgentPhase,
  AgentExecutionContext,
  AgentExecutionResult,
  AIRequest,
} from "../shared/ai-types";
import { invokeAI, getModelByCategory } from "./openrouter";
import { searchRAGContext } from "./rag-service";
import { validateContent } from "./validation-engine";
import { getDb } from "./db";
import { agents, agentExecutions, telemetryEvents } from "../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Agent Engine - Execute → Observe → Validate → Conform (EOVC) Pattern
 * 
 * This engine orchestrates autonomous agent execution through four phases:
 * 1. Execute: Run the agent's primary task using AI
 * 2. Observe: Analyze the execution results and gather metrics
 * 3. Validate: Check output against quality and brand safety criteria
 * 4. Conform: Adjust output to meet standards or trigger stop conditions
 */

export class AgentEngine {
  private userId: number;
  private agentId: number;
  private workflowExecutionId?: number;

  constructor(userId: number, agentId: number, workflowExecutionId?: number) {
    this.userId = userId;
    this.agentId = agentId;
    this.workflowExecutionId = workflowExecutionId;
  }

  /**
   * Execute agent through all EOVC phases
   */
  async execute(input: Record<string, unknown>): Promise<AgentExecutionResult> {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    // Load agent configuration
    const agentConfig = await db
      .select()
      .from(agents)
      .where(eq(agents.id, this.agentId))
      .limit(1);

    if (agentConfig.length === 0) {
      throw new Error(`Agent ${this.agentId} not found`);
    }

    const agent = agentConfig[0]!;

    if (!agent.isActive) {
      throw new Error(`Agent ${agent.name} is not active`);
    }

    // Create execution record
    const executionId = await this.createExecution("execute", input);

    try {
      // Phase 1: Execute
      const executeResult = await this.executePhase(agent, input, executionId);
      
      // Check stop conditions after execute
      if (this.shouldStop(agent, executeResult)) {
        await this.updateExecution(executionId, "execute", "stopped", executeResult);
        return {
          phase: "execute",
          status: "stopped",
          output: executeResult.output,
          confidence: executeResult.confidence,
          tokensUsed: executeResult.tokensUsed,
        };
      }

      // Phase 2: Observe
      const observeResult = await this.observePhase(agent, executeResult, executionId);
      
      // Phase 3: Validate
      const validateResult = await this.validatePhase(agent, executeResult, observeResult, executionId);
      
      if (!validateResult.passed) {
        // Phase 4: Conform (if validation failed)
        const conformResult = await this.conformPhase(agent, executeResult, validateResult, executionId);
        
        await this.updateExecution(executionId, "conform", "completed", conformResult);
        
        return {
          phase: "conform",
          status: "success",
          output: conformResult.output,
          observations: observeResult,
          confidence: conformResult.confidence,
          tokensUsed: executeResult.tokensUsed + conformResult.tokensUsed,
        };
      }

      // Validation passed, return execute result
      await this.updateExecution(executionId, "validate", "completed", executeResult);
      
      return {
        phase: "validate",
        status: "success",
        output: executeResult.output,
        observations: observeResult,
        confidence: executeResult.confidence,
        tokensUsed: executeResult.tokensUsed,
      };
    } catch (error) {
      await this.updateExecution(executionId, "execute", "failed", {
        output: {},
        confidence: 0,
        tokensUsed: 0,
        error: error instanceof Error ? error.message : String(error),
      });

      await this.logTelemetry("agent_execution_failed", {
        agentId: this.agentId,
        error: error instanceof Error ? error.message : String(error),
      }, "error");

      throw error;
    }
  }

  /**
   * Phase 1: Execute - Run the agent's primary task
   */
  private async executePhase(
    agent: typeof agents.$inferSelect,
    input: Record<string, unknown>,
    executionId: number
  ): Promise<{ output: Record<string, unknown>; confidence: number; tokensUsed: number }> {
    await this.logTelemetry("agent_phase_started", {
      agentId: this.agentId,
      phase: "execute",
      executionId,
    }, "info");

    // Retrieve RAG context if available
    let ragContext: string | undefined;
    if (input.query && typeof input.query === "string") {
      const ragResult = await searchRAGContext(this.agentId, input.query);
      ragContext = ragResult.context;
    }

    // Build prompt with RAG context
    let prompt = this.buildPrompt(agent, input);
    if (ragContext) {
      prompt = `Context from knowledge base:\n${ragContext}\n\n${prompt}`;
    }

    // Select model based on agent's policy
    const model = getModelByCategory(agent.modelPolicy);

    // Prepare AI request
    const aiRequest: AIRequest = {
      model: agent.defaultModel || model.id,
      modality: "text",
      prompt,
      systemInstruction: agent.systemPrompt || undefined,
      config: agent.config || undefined,
    };

    // Invoke AI
    const response = await invokeAI<Record<string, unknown>>(aiRequest);

    await this.logTelemetry("agent_phase_completed", {
      agentId: this.agentId,
      phase: "execute",
      executionId,
      tokensUsed: response.tokensUsed.total,
    }, "info");

    return {
      output: typeof response.content === "string" 
        ? { result: response.content }
        : response.content,
      confidence: response.confidence,
      tokensUsed: response.tokensUsed.total,
    };
  }

  /**
   * Phase 2: Observe - Analyze execution results
   */
  private async observePhase(
    agent: typeof agents.$inferSelect,
    executeResult: { output: Record<string, unknown>; confidence: number; tokensUsed: number },
    executionId: number
  ): Promise<Record<string, unknown>> {
    await this.logTelemetry("agent_phase_started", {
      agentId: this.agentId,
      phase: "observe",
      executionId,
    }, "info");

    const observations = {
      outputKeys: Object.keys(executeResult.output),
      confidence: executeResult.confidence,
      tokensUsed: executeResult.tokensUsed,
      hasExpectedOutputs: this.checkExpectedOutputs(agent, executeResult.output),
      timestamp: new Date().toISOString(),
    };

    await this.logTelemetry("agent_phase_completed", {
      agentId: this.agentId,
      phase: "observe",
      executionId,
      observations,
    }, "info");

    return observations;
  }

  /**
   * Phase 3: Validate - Check output quality and compliance
   */
  private async validatePhase(
    agent: typeof agents.$inferSelect,
    executeResult: { output: Record<string, unknown>; confidence: number },
    observations: Record<string, unknown>,
    executionId: number
  ): Promise<{ passed: boolean; score: number; issues: string[] }> {
    await this.logTelemetry("agent_phase_started", {
      agentId: this.agentId,
      phase: "validate",
      executionId,
    }, "info");

    // Basic validation: check confidence threshold
    const confidenceThreshold = 0.7;
    const issues: string[] = [];

    if (executeResult.confidence < confidenceThreshold) {
      issues.push(`Confidence ${executeResult.confidence} below threshold ${confidenceThreshold}`);
    }

    // Check expected outputs
    if (observations.hasExpectedOutputs === false) {
      issues.push("Missing expected output fields");
    }

    // Validate content if it's text
    const textContent = this.extractTextContent(executeResult.output);
    if (textContent) {
      const validationResult = await validateContent({
        content: textContent,
        contentType: "text",
        rules: [], // Will be populated from brand safety rules
      });

      if (!validationResult.passed) {
        issues.push(...validationResult.ruleResults.flatMap((r: { issues: string[] }) => r.issues));
      }
    }

    const passed = issues.length === 0;
    const score = passed ? 1.0 : Math.max(0, 1.0 - (issues.length * 0.2));

    await this.logTelemetry("agent_phase_completed", {
      agentId: this.agentId,
      phase: "validate",
      executionId,
      passed,
      score,
      issues,
    }, passed ? "info" : "warning");

    return { passed, score, issues };
  }

  /**
   * Phase 4: Conform - Adjust output to meet standards
   */
  private async conformPhase(
    agent: typeof agents.$inferSelect,
    executeResult: { output: Record<string, unknown>; tokensUsed: number },
    validationResult: { passed: boolean; score: number; issues: string[] },
    executionId: number
  ): Promise<{ output: Record<string, unknown>; confidence: number; tokensUsed: number }> {
    await this.logTelemetry("agent_phase_started", {
      agentId: this.agentId,
      phase: "conform",
      executionId,
    }, "info");

    // Build conformance prompt
    const conformPrompt = `
The previous output did not meet quality standards. Issues found:
${validationResult.issues.join("\n")}

Original output:
${JSON.stringify(executeResult.output, null, 2)}

Please revise the output to address these issues while maintaining the core intent.
`;

    const model = getModelByCategory(agent.modelPolicy);

    const aiRequest: AIRequest = {
      model: agent.defaultModel || model.id,
      modality: "text",
      prompt: conformPrompt,
      systemInstruction: agent.systemPrompt || undefined,
      config: agent.config || undefined,
    };

    const response = await invokeAI<Record<string, unknown>>(aiRequest);

    await this.logTelemetry("agent_phase_completed", {
      agentId: this.agentId,
      phase: "conform",
      executionId,
      tokensUsed: response.tokensUsed.total,
    }, "info");

    return {
      output: typeof response.content === "string" 
        ? { result: response.content }
        : response.content,
      confidence: response.confidence * 0.9, // Slightly lower confidence for conformed output
      tokensUsed: response.tokensUsed.total,
    };
  }

  /**
   * Check if agent should stop based on stop conditions
   */
  private shouldStop(
    agent: typeof agents.$inferSelect,
    result: { output: Record<string, unknown>; confidence: number }
  ): boolean {
    if (!agent.stopConditions || agent.stopConditions.length === 0) {
      return false;
    }

    for (const condition of agent.stopConditions) {
      // Check confidence threshold
      if (condition.includes("confidence") && condition.includes("<")) {
        const threshold = parseFloat(condition.split("<")[1]?.trim() || "0");
        if (result.confidence < threshold) {
          return true;
        }
      }

      // Check for specific output flags
      if (condition.includes("brand_violation") && result.output.brandViolation === true) {
        return true;
      }

      if (condition.includes("no_gain_detected") && result.output.noGain === true) {
        return true;
      }
    }

    return false;
  }

  /**
   * Build prompt from agent configuration and input
   */
  private buildPrompt(agent: typeof agents.$inferSelect, input: Record<string, unknown>): string {
    let prompt = `Role: ${agent.role}\n\n`;
    
    if (agent.description) {
      prompt += `Description: ${agent.description}\n\n`;
    }

    prompt += "Input:\n";
    for (const [key, value] of Object.entries(input)) {
      prompt += `${key}: ${JSON.stringify(value)}\n`;
    }

    if (agent.outputs && agent.outputs.length > 0) {
      prompt += `\nExpected outputs: ${agent.outputs.join(", ")}`;
    }

    return prompt;
  }

  /**
   * Check if output contains expected fields
   */
  private checkExpectedOutputs(
    agent: typeof agents.$inferSelect,
    output: Record<string, unknown>
  ): boolean {
    if (!agent.outputs || agent.outputs.length === 0) {
      return true;
    }

    const outputKeys = Object.keys(output);
    return agent.outputs.every(expected => outputKeys.includes(expected));
  }

  /**
   * Extract text content from output for validation
   */
  private extractTextContent(output: Record<string, unknown>): string | null {
    // Try common text fields
    const textFields = ["result", "content", "text", "message", "response"];
    
    for (const field of textFields) {
      if (field in output && typeof output[field] === "string") {
        return output[field] as string;
      }
    }

    // Fallback to JSON string
    return JSON.stringify(output);
  }

  /**
   * Create execution record in database
   */
  private async createExecution(phase: AgentPhase, input: Record<string, unknown>): Promise<number> {
    const db = await getDb();
    if (!db) {
      throw new Error("Database not available");
    }

    const result = await db.insert(agentExecutions).values({
      agentId: this.agentId,
      workflowExecutionId: this.workflowExecutionId,
      userId: this.userId,
      phase,
      status: "running",
      input,
      startedAt: new Date(),
    });

    return result[0].insertId;
  }

  /**
   * Update execution record
   */
  private async updateExecution(
    executionId: number,
    phase: AgentPhase,
    status: "completed" | "failed" | "stopped",
    result: { output: Record<string, unknown>; confidence: number; tokensUsed: number; error?: string }
  ): Promise<void> {
    const db = await getDb();
    if (!db) {
      return;
    }

    await db
      .update(agentExecutions)
      .set({
        phase,
        status,
        output: result.output,
        confidence: result.confidence,
        tokensUsed: result.tokensUsed,
        error: result.error,
        completedAt: new Date(),
      })
      .where(eq(agentExecutions.id, executionId));
  }

  /**
   * Log telemetry event
   */
  private async logTelemetry(
    eventType: string,
    eventData: Record<string, unknown>,
    severity: "info" | "warning" | "error" | "critical"
  ): Promise<void> {
    const db = await getDb();
    if (!db) {
      return;
    }

    await db.insert(telemetryEvents).values({
      userId: this.userId,
      agentId: this.agentId,
      workflowExecutionId: this.workflowExecutionId,
      eventType,
      eventData,
      severity,
    });
  }
}
