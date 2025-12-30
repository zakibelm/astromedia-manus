import type { ValidationRequest, ValidationResult } from "../shared/ai-types";
import { getDb } from "./db";
import { brandSafetyRules } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { invokeAI } from "./openrouter";

/**
 * Validation Engine - Brand Safety & Content Quality
 * Validates content against tone, brand, reputation, and compliance criteria
 */

/**
 * Validate content against brand safety rules
 */
export async function validateContent(request: ValidationRequest): Promise<ValidationResult> {
  const db = await getDb();
  
  // If no rules provided, load from database
  let rules = request.rules;
  if (rules.length === 0 && db) {
    const dbRules = await db
      .select()
      .from(brandSafetyRules)
      .where(eq(brandSafetyRules.isActive, true));

    rules = dbRules.map(rule => ({
      type: rule.ruleType,
      threshold: rule.threshold,
      criteria: rule.criteria || {},
    }));
  }

  // If still no rules, use default validation
  if (rules.length === 0) {
    return defaultValidation(request.content);
  }

  const ruleResults: Array<{
    ruleType: string;
    score: number;
    passed: boolean;
    issues: string[];
  }> = [];

  // Validate against each rule
  for (const rule of rules) {
    const result = await validateAgainstRule(request.content, rule);
    ruleResults.push(result);
  }

  // Calculate overall score
  const totalScore = ruleResults.reduce((sum, r) => sum + r.score, 0);
  const overallScore = ruleResults.length > 0 ? totalScore / ruleResults.length : 1.0;
  const passed = ruleResults.every(r => r.passed);

  // Generate recommendations if validation failed
  const recommendations: string[] = [];
  if (!passed) {
    for (const result of ruleResults) {
      if (!result.passed) {
        recommendations.push(`Improve ${result.ruleType}: ${result.issues.join(", ")}`);
      }
    }
  }

  return {
    passed,
    overallScore,
    ruleResults,
    recommendations: recommendations.length > 0 ? recommendations : undefined,
  };
}

/**
 * Validate content against a specific rule
 */
async function validateAgainstRule(
  content: string | { type: string; url: string },
  rule: {
    type: "tone" | "brand" | "reputation" | "compliance";
    threshold: number;
    criteria: Record<string, unknown>;
  }
): Promise<{
  ruleType: string;
  score: number;
  passed: boolean;
  issues: string[];
}> {
  const contentText = typeof content === "string" ? content : `[${content.type}] ${content.url}`;
  const issues: string[] = [];

  switch (rule.type) {
    case "tone":
      return await validateTone(contentText, rule.criteria, rule.threshold);
    
    case "brand":
      return await validateBrand(contentText, rule.criteria, rule.threshold);
    
    case "reputation":
      return await validateReputation(contentText, rule.criteria, rule.threshold);
    
    case "compliance":
      return await validateCompliance(contentText, rule.criteria, rule.threshold);
    
    default:
      return {
        ruleType: rule.type,
        score: 1.0,
        passed: true,
        issues: [],
      };
  }
}

/**
 * Validate tone (professional, friendly, formal, etc.)
 */
async function validateTone(
  content: string,
  criteria: Record<string, unknown>,
  threshold: number
): Promise<{
  ruleType: string;
  score: number;
  passed: boolean;
  issues: string[];
}> {
  const toneGuidelines = criteria.toneGuidelines as string | undefined;
  
  if (!toneGuidelines) {
    return {
      ruleType: "tone",
      score: 1.0,
      passed: true,
      issues: [],
    };
  }

  // Use AI to analyze tone
  const prompt = `
Analyze the tone of the following content and rate it from 0 to 1 based on these guidelines:
${toneGuidelines}

Content:
${content}

Respond with a JSON object containing:
- score: number between 0 and 1
- issues: array of strings describing any tone issues
`;

  try {
    const response = await invokeAI<{ score: number; issues: string[] }>({
      model: "openai/gpt-4o-mini",
      modality: "text",
      prompt,
      responseSchema: {
        type: "object",
        properties: {
          score: { type: "number" },
          issues: { type: "array", items: { type: "string" } },
        },
        required: ["score", "issues"],
        additionalProperties: false,
      },
    });

    const result = response.content;
    
    return {
      ruleType: "tone",
      score: result.score,
      passed: result.score >= threshold,
      issues: result.issues,
    };
  } catch (error) {
    console.error("Tone validation failed:", error);
    return {
      ruleType: "tone",
      score: 0.5,
      passed: false,
      issues: ["Failed to analyze tone"],
    };
  }
}

/**
 * Validate brand consistency
 */
async function validateBrand(
  content: string,
  criteria: Record<string, unknown>,
  threshold: number
): Promise<{
  ruleType: string;
  score: number;
  passed: boolean;
  issues: string[];
}> {
  const issues: string[] = [];
  let score = 1.0;

  // Check for forbidden terms
  const forbiddenTerms = criteria.forbiddenTerms as string[] | undefined;
  if (forbiddenTerms) {
    const lowerContent = content.toLowerCase();
    for (const term of forbiddenTerms) {
      if (lowerContent.includes(term.toLowerCase())) {
        issues.push(`Contains forbidden term: "${term}"`);
        score -= 0.3;
      }
    }
  }

  // Check for required elements
  const requiredElements = criteria.requiredElements as string[] | undefined;
  if (requiredElements) {
    const lowerContent = content.toLowerCase();
    for (const element of requiredElements) {
      if (!lowerContent.includes(element.toLowerCase())) {
        issues.push(`Missing required element: "${element}"`);
        score -= 0.2;
      }
    }
  }

  score = Math.max(0, score);

  return {
    ruleType: "brand",
    score,
    passed: score >= threshold,
    issues,
  };
}

/**
 * Validate reputation risk
 */
async function validateReputation(
  content: string,
  criteria: Record<string, unknown>,
  threshold: number
): Promise<{
  ruleType: string;
  score: number;
  passed: boolean;
  issues: string[];
}> {
  // Use AI to assess reputation risk
  const prompt = `
Analyze the following content for potential reputation risks. Consider:
- Controversial statements
- Misleading claims
- Offensive language
- Legal concerns

Content:
${content}

Rate the reputation risk from 0 (high risk) to 1 (no risk) and list any issues.

Respond with a JSON object containing:
- score: number between 0 and 1 (1 = safe, 0 = high risk)
- issues: array of strings describing reputation risks
`;

  try {
    const response = await invokeAI<{ score: number; issues: string[] }>({
      model: "openai/gpt-4o-mini",
      modality: "text",
      prompt,
      responseSchema: {
        type: "object",
        properties: {
          score: { type: "number" },
          issues: { type: "array", items: { type: "string" } },
        },
        required: ["score", "issues"],
        additionalProperties: false,
      },
    });

    const result = response.content;
    
    return {
      ruleType: "reputation",
      score: result.score,
      passed: result.score >= threshold,
      issues: result.issues,
    };
  } catch (error) {
    console.error("Reputation validation failed:", error);
    return {
      ruleType: "reputation",
      score: 0.5,
      passed: false,
      issues: ["Failed to analyze reputation risk"],
    };
  }
}

/**
 * Validate compliance (legal, regulatory, etc.)
 */
async function validateCompliance(
  content: string,
  criteria: Record<string, unknown>,
  threshold: number
): Promise<{
  ruleType: string;
  score: number;
  passed: boolean;
  issues: string[];
}> {
  const issues: string[] = [];
  let score = 1.0;

  // Check for required keywords (e.g., disclaimers)
  const keywords = criteria.keywords as string[] | undefined;
  if (keywords) {
    const lowerContent = content.toLowerCase();
    for (const keyword of keywords) {
      if (!lowerContent.includes(keyword.toLowerCase())) {
        issues.push(`Missing compliance keyword: "${keyword}"`);
        score -= 0.25;
      }
    }
  }

  score = Math.max(0, score);

  return {
    ruleType: "compliance",
    score,
    passed: score >= threshold,
    issues,
  };
}

/**
 * Default validation when no rules are configured
 */
function defaultValidation(content: string | { type: string; url: string }): ValidationResult {
  const contentText = typeof content === "string" ? content : `[${content.type}]`;
  
  // Basic checks
  const issues: string[] = [];
  let score = 1.0;

  if (contentText.length < 10) {
    issues.push("Content too short");
    score -= 0.3;
  }

  if (contentText.length > 10000) {
    issues.push("Content too long");
    score -= 0.1;
  }

  return {
    passed: issues.length === 0,
    overallScore: Math.max(0, score),
    ruleResults: [
      {
        ruleType: "default",
        score: Math.max(0, score),
        passed: issues.length === 0,
        issues,
      },
    ],
  };
}

/**
 * Validate image content
 */
export async function validateImage(imageUrl: string, userId: number): Promise<ValidationResult> {
  // Use AI vision model to analyze image
  const prompt = `
Analyze this image for:
1. Brand safety (no inappropriate content)
2. Quality (resolution, composition)
3. Relevance to professional/marketing context

Rate from 0 to 1 and list any issues.
`;

  try {
    const response = await invokeAI<{ score: number; issues: string[] }>({
      model: "openai/gpt-4-vision-preview",
      modality: "text",
      prompt,
      inputAssets: [{ url: imageUrl, type: "image" }],
      responseSchema: {
        type: "object",
        properties: {
          score: { type: "number" },
          issues: { type: "array", items: { type: "string" } },
        },
        required: ["score", "issues"],
        additionalProperties: false,
      },
    });

    const result = response.content;
    
    return {
      passed: result.score >= 0.7,
      overallScore: result.score,
      ruleResults: [
        {
          ruleType: "image_safety",
          score: result.score,
          passed: result.score >= 0.7,
          issues: result.issues,
        },
      ],
    };
  } catch (error) {
    console.error("Image validation failed:", error);
    return {
      passed: false,
      overallScore: 0.5,
      ruleResults: [
        {
          ruleType: "image_safety",
          score: 0.5,
          passed: false,
          issues: ["Failed to analyze image"],
        },
      ],
    };
  }
}
