import type { AIRequest, AIResponse, AIStreamChunk, AIModel } from "../shared/ai-types";

/**
 * OpenRouter API Abstraction
 * Single point of integration for all AI models
 * 
 * CRITICAL: Never use provider-specific SDKs (OpenAI, Anthropic, Google, etc.)
 * All AI calls MUST go through this abstraction
 */

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1";

// Available models catalog (non-exhaustive, dynamically selectable)
export const AI_MODELS: Record<string, AIModel> = {
  // Fast text models
  "openai/gpt-4o-mini": {
    id: "openai/gpt-4o-mini",
    name: "GPT-4o Mini",
    provider: "OpenAI",
    modality: "text",
    category: "fast-text",
    contextWindow: 128000,
    maxOutputTokens: 16384,
    pricing: { prompt: 0.15, completion: 0.6 },
    capabilities: { streaming: true, functionCalling: true, vision: true, jsonMode: true },
  },
  "anthropic/claude-3-haiku": {
    id: "anthropic/claude-3-haiku",
    name: "Claude 3 Haiku",
    provider: "Anthropic",
    modality: "text",
    category: "fast-text",
    contextWindow: 200000,
    maxOutputTokens: 4096,
    pricing: { prompt: 0.25, completion: 1.25 },
    capabilities: { streaming: true, functionCalling: true, vision: true, jsonMode: true },
  },
  
  // Advanced text models
  "openai/gpt-4o": {
    id: "openai/gpt-4o",
    name: "GPT-4o",
    provider: "OpenAI",
    modality: "text",
    category: "advanced-text",
    contextWindow: 128000,
    maxOutputTokens: 16384,
    pricing: { prompt: 2.5, completion: 10 },
    capabilities: { streaming: true, functionCalling: true, vision: true, jsonMode: true },
  },
  "anthropic/claude-3.5-sonnet": {
    id: "anthropic/claude-3.5-sonnet",
    name: "Claude 3.5 Sonnet",
    provider: "Anthropic",
    modality: "text",
    category: "advanced-text",
    contextWindow: 200000,
    maxOutputTokens: 8192,
    pricing: { prompt: 3, completion: 15 },
    capabilities: { streaming: true, functionCalling: true, vision: true, jsonMode: true },
  },
  "google/gemini-2.0-flash-exp": {
    id: "google/gemini-2.0-flash-exp",
    name: "Gemini 2.0 Flash",
    provider: "Google",
    modality: "text",
    category: "advanced-text",
    contextWindow: 1000000,
    maxOutputTokens: 8192,
    pricing: { prompt: 0, completion: 0 },
    capabilities: { streaming: true, functionCalling: true, vision: true, jsonMode: true },
  },
  
  // Multimodal models
  "openai/gpt-4-vision-preview": {
    id: "openai/gpt-4-vision-preview",
    name: "GPT-4 Vision",
    provider: "OpenAI",
    modality: "text",
    category: "multimodal",
    contextWindow: 128000,
    maxOutputTokens: 4096,
    pricing: { prompt: 10, completion: 30 },
    capabilities: { streaming: true, vision: true, jsonMode: true },
  },
  
  // Image generation models
  "stability-ai/stable-diffusion-xl": {
    id: "stability-ai/stable-diffusion-xl",
    name: "Stable Diffusion XL",
    provider: "Stability AI",
    modality: "image",
    category: "image-generation",
    contextWindow: 77,
    pricing: { prompt: 0, completion: 0 },
    capabilities: {},
  },
  "black-forest-labs/flux-1.1-pro": {
    id: "black-forest-labs/flux-1.1-pro",
    name: "Flux 1.1 Pro",
    provider: "Black Forest Labs",
    modality: "image",
    category: "image-generation",
    contextWindow: 77,
    pricing: { prompt: 0, completion: 0 },
    capabilities: {},
  },
};

/**
 * Get OpenRouter API key from environment
 */
function getApiKey(): string {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY environment variable is not set");
  }
  return apiKey;
}

/**
 * Get model by category (selects best available model for the category)
 */
export function getModelByCategory(category: string): AIModel {
  const models = Object.values(AI_MODELS).filter(m => m.category === category);
  if (models.length === 0) {
    throw new Error(`No models found for category: ${category}`);
  }
  // Return first available model (can be enhanced with load balancing)
  return models[0]!;
}

/**
 * Invoke AI model via OpenRouter
 */
export async function invokeAI<T = string>(request: AIRequest): Promise<AIResponse<T>> {
  const startTime = Date.now();
  const apiKey = getApiKey();

  // Build OpenRouter request
  const messages: Array<{ role: string; content: unknown }> = [];
  
  if (request.systemInstruction) {
    messages.push({
      role: "system",
      content: request.systemInstruction,
    });
  }

  // Handle multimodal input
  if (request.inputAssets && request.inputAssets.length > 0) {
    const content: Array<{ type: string; text?: string; image_url?: { url: string } }> = [
      { type: "text", text: request.prompt },
    ];
    
    for (const asset of request.inputAssets) {
      if (asset.type === "image") {
        content.push({
          type: "image_url",
          image_url: { url: asset.url },
        });
      }
    }
    
    messages.push({
      role: "user",
      content,
    });
  } else {
    messages.push({
      role: "user",
      content: request.prompt,
    });
  }

  const body: Record<string, unknown> = {
    model: request.model,
    messages,
  };

  // Add config parameters
  if (request.config) {
    if (request.config.temperature !== undefined) body.temperature = request.config.temperature;
    if (request.config.maxTokens !== undefined) body.max_tokens = request.config.maxTokens;
    if (request.config.topP !== undefined) body.top_p = request.config.topP;
    if (request.config.stopSequences) body.stop = request.config.stopSequences;
    if (request.config.seed !== undefined) body.seed = request.config.seed;
  }

  // Add response format for structured output
  if (request.responseSchema) {
    body.response_format = {
      type: "json_schema",
      json_schema: {
        name: "response",
        strict: true,
        schema: request.responseSchema,
      },
    };
  }

  try {
    const response = await fetch(`${OPENROUTER_API_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.VITE_APP_ID || "https://astromedia.manus.space",
        "X-Title": "AstroMedia Creative Suite",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenRouter API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as {
      id: string;
      model: string;
      choices: Array<{
        message: { content: string; role: string };
        finish_reason: string;
      }>;
      usage: {
        prompt_tokens: number;
        completion_tokens: number;
        total_tokens: number;
      };
    };

    const choice = data.choices[0];
    if (!choice) {
      throw new Error("No response from OpenRouter");
    }

    const latency = Date.now() - startTime;
    let content: T;
    
    // Parse JSON if response schema was provided
    if (request.responseSchema) {
      content = JSON.parse(choice.message.content) as T;
    } else {
      content = choice.message.content as T;
    }

    return {
      content,
      confidence: 0.85, // Can be enhanced with model-specific confidence scoring
      tokensUsed: {
        prompt: data.usage.prompt_tokens,
        completion: data.usage.completion_tokens,
        total: data.usage.total_tokens,
      },
      model: data.model,
      finishReason: choice.finish_reason as AIResponse["finishReason"],
      metadata: {
        latency,
        cached: false,
      },
    };
  } catch (error) {
    throw new Error(`Failed to invoke AI: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Invoke AI with streaming response
 */
export async function* invokeAIStream(request: AIRequest): AsyncGenerator<AIStreamChunk> {
  const apiKey = getApiKey();

  const messages: Array<{ role: string; content: unknown }> = [];
  
  if (request.systemInstruction) {
    messages.push({
      role: "system",
      content: request.systemInstruction,
    });
  }

  messages.push({
    role: "user",
    content: request.prompt,
  });

  const body: Record<string, unknown> = {
    model: request.model,
    messages,
    stream: true,
  };

  if (request.config) {
    if (request.config.temperature !== undefined) body.temperature = request.config.temperature;
    if (request.config.maxTokens !== undefined) body.max_tokens = request.config.maxTokens;
    if (request.config.topP !== undefined) body.top_p = request.config.topP;
  }

  const response = await fetch(`${OPENROUTER_API_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.VITE_APP_ID || "https://astromedia.manus.space",
      "X-Title": "AstroMedia Creative Suite",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenRouter API error: ${response.status} - ${error}`);
  }

  if (!response.body) {
    throw new Error("No response body from OpenRouter");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      
      if (done) {
        yield { delta: "", done: true };
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6);
          if (data === "[DONE]") {
            yield { delta: "", done: true };
            return;
          }

          try {
            const parsed = JSON.parse(data) as {
              choices: Array<{
                delta: { content?: string };
                finish_reason?: string;
              }>;
            };
            const delta = parsed.choices[0]?.delta.content || "";
            if (delta) {
              yield { delta, done: false };
            }
          } catch {
            // Skip invalid JSON
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/**
 * Generate image via OpenRouter (or fallback to built-in image generation)
 */
export async function generateImage(request: AIRequest): Promise<AIResponse<{ url: string }>> {
  // For now, delegate to built-in image generation
  // In production, this would route to appropriate image generation models via OpenRouter
  const { generateImage: builtInGenerate } = await import("./_core/imageGeneration");
  
  const result = await builtInGenerate({
    prompt: request.prompt,
    originalImages: request.inputAssets?.filter(asset => asset.type === "image").map(asset => ({
      url: asset.url,
      mimeType: "image/jpeg" as const,
    })),
  });

  if (!result.url) {
    throw new Error("Image generation failed: no URL returned");
  }

  return {
    content: { url: result.url },
    confidence: 0.9,
    tokensUsed: { prompt: 0, completion: 0, total: 0 },
    model: request.model,
    finishReason: "stop",
  };
}
