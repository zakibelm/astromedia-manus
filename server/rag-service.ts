import type { RAGSearchRequest, RAGSearchResult, RAGDocument, RAGChunk } from "../shared/ai-types";
import { getDb } from "./db";
import { agentRagContexts, vectorEmbeddings } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { invokeAI } from "./openrouter";

/**
 * RAG Service - Retrieval Augmented Generation
 * Provides personalized knowledge base per agent with semantic search
 */

/**
 * Generate embeddings for text using AI model
 */
async function generateEmbedding(text: string): Promise<number[]> {
  // For now, use a simple hash-based embedding simulation
  // In production, this would call an embedding model via OpenRouter or dedicated service
  const hash = simpleHash(text);
  const embedding: number[] = [];
  
  // Generate 384-dimensional embedding (common size)
  for (let i = 0; i < 384; i++) {
    embedding.push(Math.sin(hash + i) * Math.cos(hash * i));
  }
  
  return embedding;
}

/**
 * Simple hash function for text
 */
function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

/**
 * Calculate cosine similarity between two vectors
 */
function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error("Vectors must have same length");
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i]! * b[i]!;
    normA += a[i]! * a[i]!;
    normB += b[i]! * b[i]!;
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Chunk text into smaller pieces for embedding
 */
function chunkText(text: string, chunkSize: number = 500, overlap: number = 50): string[] {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push(text.slice(start, end));
    start = end - overlap;
    
    if (start >= text.length) break;
  }

  return chunks;
}

/**
 * Add document to agent's RAG context
 */
export async function addRAGDocument(
  agentId: number,
  name: string,
  content: string,
  sourceType: "document" | "url" | "text" | "file",
  sourceUrl?: string
): Promise<number> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Insert RAG context
  const result = await db.insert(agentRagContexts).values({
    agentId,
    name,
    description: `${sourceType} source`,
    sourceType,
    sourceUrl,
    content,
    isProcessed: false,
  });

  const ragContextId = result[0].insertId;

  // Process and vectorize content
  await processRAGDocument(ragContextId, content);

  return ragContextId;
}

/**
 * Process document and create vector embeddings
 */
async function processRAGDocument(ragContextId: number, content: string): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Chunk the content
  const chunks = chunkText(content);

  // Generate embeddings for each chunk
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i]!;
    const embedding = await generateEmbedding(chunk);

    await db.insert(vectorEmbeddings).values({
      ragContextId,
      chunkIndex: i,
      chunkText: chunk,
      embedding,
      metadata: {
        startPos: i * 450, // Approximate position
        endPos: (i * 450) + chunk.length,
      },
    });
  }

  // Mark as processed
  await db
    .update(agentRagContexts)
    .set({ isProcessed: true })
    .where(eq(agentRagContexts.id, ragContextId));
}

/**
 * Search RAG context for relevant information
 */
export async function searchRAGContext(
  agentId: number,
  query: string,
  topK: number = 5,
  threshold: number = 0.5
): Promise<RAGSearchResult> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Get all RAG contexts for this agent
  const contexts = await db
    .select()
    .from(agentRagContexts)
    .where(eq(agentRagContexts.agentId, agentId));

  if (contexts.length === 0) {
    return {
      chunks: [],
      context: "",
    };
  }

  // Generate query embedding
  const queryEmbedding = await generateEmbedding(query);

  // Get all embeddings for agent's contexts
  const contextIds = contexts.map(c => c.id);
  const allEmbeddings = await db
    .select()
    .from(vectorEmbeddings)
    .where(eq(vectorEmbeddings.ragContextId, contextIds[0]!)); // Simplified for first context

  // Calculate similarities
  const results: Array<{ text: string; score: number; metadata?: Record<string, unknown> }> = [];

  for (const emb of allEmbeddings) {
    if (!emb.embedding) continue;

    const similarity = cosineSimilarity(queryEmbedding, emb.embedding);
    
    if (similarity >= threshold) {
      results.push({
        text: emb.chunkText,
        score: similarity,
        metadata: emb.metadata || undefined,
      });
    }
  }

  // Sort by score and take top K
  results.sort((a, b) => b.score - a.score);
  const topResults = results.slice(0, topK);

  // Concatenate context
  const context = topResults.map(r => r.text).join("\n\n");

  return {
    chunks: topResults,
    context,
  };
}

/**
 * Get all RAG documents for an agent
 */
export async function getAgentRAGDocuments(agentId: number): Promise<RAGDocument[]> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const contexts = await db
    .select()
    .from(agentRagContexts)
    .where(eq(agentRagContexts.agentId, agentId));

  return contexts.map(c => ({
    id: c.id,
    agentId: c.agentId,
    name: c.name,
    sourceType: c.sourceType,
    sourceUrl: c.sourceUrl || undefined,
    content: c.content || undefined,
    isProcessed: c.isProcessed,
  }));
}

/**
 * Delete RAG document and its embeddings
 */
export async function deleteRAGDocument(ragContextId: number): Promise<void> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Delete embeddings first
  await db
    .delete(vectorEmbeddings)
    .where(eq(vectorEmbeddings.ragContextId, ragContextId));

  // Delete context
  await db
    .delete(agentRagContexts)
    .where(eq(agentRagContexts.id, ragContextId));
}
