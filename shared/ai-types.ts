/**
 * AI Abstraction Types - OpenRouter First
 * All AI interactions must go through these interfaces
 */

export type AIModality = "text" | "image" | "video" | "audio";

export type AIModelCategory = 
  | "fast-text" 
  | "advanced-text" 
  | "multimodal" 
  | "image-generation" 
  | "video-generation"
  | "audio-generation";

export interface AIModel {
  id: string;
  name: string;
  provider: string;
  modality: AIModality;
  category: AIModelCategory;
  contextWindow: number;
  maxOutputTokens?: number;
  pricing: {
    prompt: number; // per 1M tokens
    completion: number; // per 1M tokens
  };
  capabilities: {
    streaming?: boolean;
    functionCalling?: boolean;
    vision?: boolean;
    jsonMode?: boolean;
  };
}

export interface AIRequest {
  model: string;
  modality: AIModality;
  prompt: string;
  systemInstruction?: string;
  inputAssets?: Array<{
    url: string;
    type: "image" | "audio" | "video" | "document";
  }>;
  responseSchema?: Record<string, unknown>;
  config?: {
    temperature?: number;
    maxTokens?: number;
    topP?: number;
    topK?: number;
    stopSequences?: string[];
    seed?: number;
    // Image/Video specific
    width?: number;
    height?: number;
    duration?: number;
    style?: string;
    negativePrompt?: string;
  };
  stream?: boolean;
}

export interface AIResponse<T = unknown> {
  content: T;
  confidence: number;
  tokensUsed: {
    prompt: number;
    completion: number;
    total: number;
  };
  model: string;
  finishReason: "stop" | "length" | "content_filter" | "tool_calls" | "error";
  metadata?: {
    latency?: number;
    cost?: number;
    cached?: boolean;
  };
}

export interface AIStreamChunk {
  delta: string;
  done: boolean;
  tokensUsed?: number;
}

/**
 * Agent Execution Pattern: Execute → Observe → Validate → Conform (EOVC)
 */
export type AgentPhase = "execute" | "observe" | "validate" | "conform";

export interface AgentContract {
  agent: string;
  role: string;
  modelPolicy: AIModelCategory;
  inputs: string[];
  outputs: string[];
  stopConditions: string[];
}

export interface AgentExecutionContext {
  agentId: number;
  phase: AgentPhase;
  input: Record<string, unknown>;
  ragContext?: string[]; // Retrieved context chunks
  previousPhaseResults?: Record<AgentPhase, unknown>;
}

export interface AgentExecutionResult {
  phase: AgentPhase;
  status: "success" | "failed" | "stopped";
  output: Record<string, unknown>;
  observations?: Record<string, unknown>;
  confidence: number;
  tokensUsed: number;
  error?: string;
  nextPhase?: AgentPhase;
}

/**
 * Validation & Brand Safety
 */
export interface ValidationRequest {
  content: string | { type: string; url: string };
  contentType: "text" | "image" | "video";
  rules: Array<{
    type: "tone" | "brand" | "reputation" | "compliance";
    threshold: number;
    criteria: Record<string, unknown>;
  }>;
}

export interface ValidationResult {
  passed: boolean;
  overallScore: number;
  ruleResults: Array<{
    ruleType: string;
    score: number;
    passed: boolean;
    issues: string[];
  }>;
  recommendations?: string[];
}

/**
 * RAG System Types
 */
export interface RAGDocument {
  id: number;
  agentId: number;
  name: string;
  sourceType: "document" | "url" | "text" | "file";
  sourceUrl?: string;
  content?: string;
  isProcessed: boolean;
}

export interface RAGChunk {
  id: number;
  ragContextId: number;
  chunkIndex: number;
  chunkText: string;
  embedding?: number[];
  metadata?: {
    startPos?: number;
    endPos?: number;
    pageNumber?: number;
  };
}

export interface RAGSearchRequest {
  agentId: number;
  query: string;
  topK?: number;
  threshold?: number;
}

export interface RAGSearchResult {
  chunks: Array<{
    text: string;
    score: number;
    metadata?: Record<string, unknown>;
  }>;
  context: string; // Concatenated relevant chunks
}

/**
 * Workflow Types
 */
export type WorkflowNodeType = "agent" | "condition" | "merge" | "split";

export interface WorkflowNode {
  id: string;
  type: WorkflowNodeType;
  agentId?: number;
  config?: Record<string, unknown>;
  position: { x: number; y: number };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  condition?: string;
}

export interface WorkflowDefinition {
  id: number;
  name: string;
  description?: string;
  systemPrompt?: string;
  objective?: string;
  channels?: string[];
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  status: "draft" | "active" | "paused" | "archived";
}

export interface WorkflowExecutionState {
  workflowId: number;
  executionId: number;
  status: "pending" | "running" | "completed" | "failed" | "cancelled";
  currentNode?: string;
  nodeStates: Record<string, {
    status: "pending" | "running" | "completed" | "failed";
    result?: unknown;
    error?: string;
  }>;
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  startedAt?: Date;
  completedAt?: Date;
}

/**
 * Telemetry Types
 */
export interface TelemetryEvent {
  userId: number;
  agentId?: number;
  workflowExecutionId?: number;
  eventType: string;
  eventData: Record<string, unknown>;
  severity: "info" | "warning" | "error" | "critical";
  timestamp: Date;
}

export interface AgentMetrics {
  agentId: number;
  totalExecutions: number;
  successRate: number;
  averageConfidence: number;
  averageTokensUsed: number;
  averageLatency: number;
  lastExecutedAt?: Date;
}

export interface WorkflowMetrics {
  workflowId: number;
  totalExecutions: number;
  successRate: number;
  averageExecutionTime: number;
  lastExecutedAt?: Date;
}
