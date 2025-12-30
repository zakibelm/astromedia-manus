import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
  createAgent,
  getAgentById,
  getAgentsByUser,
  updateAgent,
  deleteAgent,
  createWorkflow,
  getWorkflowById,
  getWorkflowsByUser,
  updateWorkflow,
  deleteWorkflow,
  getWorkflowExecutions,
  getAgentExecutions,
  createPromptTemplate,
  getPromptTemplates,
  getPublicPromptTemplates,
  updatePromptTemplate,
  incrementPromptTemplateUsage,
  createBrandSafetyRule,
  getBrandSafetyRules,
  getActiveBrandSafetyRules,
  updateBrandSafetyRule,
  createCreativeAsset,
  getCreativeAssets,
  getTelemetryEvents,
  getTelemetryEventsByAgent,
} from "./db-helpers";
import { AgentEngine } from "./agent-engine";
import { addRAGDocument, searchRAGContext, getAgentRAGDocuments, deleteRAGDocument } from "./rag-service";
import { generateImage } from "./openrouter";
import { AI_MODELS } from "./openrouter";

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ============================================================================
  // AGENTS
  // ============================================================================
  agents: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await getAgentsByUser(ctx.user.id);
    }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getAgentById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        slug: z.string(),
        role: z.string(),
        description: z.string().optional(),
        modelPolicy: z.string(),
        defaultModel: z.string().optional(),
        systemPrompt: z.string().optional(),
        config: z.any().optional(),
        inputs: z.array(z.string()).optional(),
        outputs: z.array(z.string()).optional(),
        stopConditions: z.array(z.string()).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const agentId = await createAgent(ctx.user.id, input);
        return { id: agentId };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        role: z.string().optional(),
        description: z.string().optional(),
        modelPolicy: z.string().optional(),
        defaultModel: z.string().optional(),
        systemPrompt: z.string().optional(),
        config: z.any().optional(),
        inputs: z.array(z.string()).optional(),
        outputs: z.array(z.string()).optional(),
        stopConditions: z.array(z.string()).optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateAgent(id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteAgent(input.id);
        return { success: true };
      }),

    execute: protectedProcedure
      .input(z.object({
        agentId: z.number(),
        input: z.any(),
        workflowExecutionId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const engine = new AgentEngine(ctx.user.id, input.agentId, input.workflowExecutionId);
        const result = await engine.execute(input.input);
        return result;
      }),

    executions: protectedProcedure
      .input(z.object({ agentId: z.number(), limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await getAgentExecutions(input.agentId, input.limit);
      }),
  }),

  // ============================================================================
  // WORKFLOWS
  // ============================================================================
  workflows: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await getWorkflowsByUser(ctx.user.id);
    }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getWorkflowById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        systemPrompt: z.string().optional(),
        objective: z.string().optional(),
        channels: z.array(z.string()).optional(),
        nodes: z.any(),
        edges: z.any(),
      }))
      .mutation(async ({ ctx, input }) => {
        const workflowId = await createWorkflow(ctx.user.id, {
          ...input,
          status: "draft",
        });
        return { id: workflowId };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        systemPrompt: z.string().optional(),
        objective: z.string().optional(),
        channels: z.array(z.string()).optional(),
        nodes: z.any().optional(),
        edges: z.any().optional(),
        status: z.enum(["draft", "active", "paused", "archived"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateWorkflow(id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteWorkflow(input.id);
        return { success: true };
      }),

    executions: protectedProcedure
      .input(z.object({ workflowId: z.number(), limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await getWorkflowExecutions(input.workflowId, input.limit);
      }),
  }),

  // ============================================================================
  // PROMPT TEMPLATES
  // ============================================================================
  prompts: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await getPromptTemplates(ctx.user.id);
    }),

    public: publicProcedure.query(async () => {
      return await getPublicPromptTemplates();
    }),

    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        template: z.string(),
        variables: z.array(z.string()).optional(),
        category: z.string().optional(),
        isPublic: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const templateId = await createPromptTemplate(ctx.user.id, input);
        return { id: templateId };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        template: z.string().optional(),
        variables: z.array(z.string()).optional(),
        category: z.string().optional(),
        isPublic: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updatePromptTemplate(id, data);
        return { success: true };
      }),

    use: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await incrementPromptTemplateUsage(input.id);
        return { success: true };
      }),
  }),

  // ============================================================================
  // RAG (Retrieval Augmented Generation)
  // ============================================================================
  rag: router({
    addDocument: protectedProcedure
      .input(z.object({
        agentId: z.number(),
        name: z.string(),
        content: z.string(),
        sourceType: z.enum(["document", "url", "text", "file"]),
        sourceUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const ragContextId = await addRAGDocument(
          input.agentId,
          input.name,
          input.content,
          input.sourceType,
          input.sourceUrl
        );
        return { id: ragContextId };
      }),

    search: protectedProcedure
      .input(z.object({
        agentId: z.number(),
        query: z.string(),
        topK: z.number().optional(),
        threshold: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return await searchRAGContext(input.agentId, input.query, input.topK, input.threshold);
      }),

    listDocuments: protectedProcedure
      .input(z.object({ agentId: z.number() }))
      .query(async ({ input }) => {
        return await getAgentRAGDocuments(input.agentId);
      }),

    deleteDocument: protectedProcedure
      .input(z.object({ ragContextId: z.number() }))
      .mutation(async ({ input }) => {
        await deleteRAGDocument(input.ragContextId);
        return { success: true };
      }),
  }),

  // ============================================================================
  // BRAND SAFETY
  // ============================================================================
  brandSafety: router({
    listRules: protectedProcedure.query(async ({ ctx }) => {
      return await getBrandSafetyRules(ctx.user.id);
    }),

    activeRules: protectedProcedure.query(async ({ ctx }) => {
      return await getActiveBrandSafetyRules(ctx.user.id);
    }),

    createRule: protectedProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        ruleType: z.enum(["tone", "brand", "reputation", "compliance"]),
        criteria: z.any(),
        threshold: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const ruleId = await createBrandSafetyRule(ctx.user.id, input);
        return { id: ruleId };
      }),

    updateRule: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        criteria: z.any().optional(),
        threshold: z.number().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updateBrandSafetyRule(id, data);
        return { success: true };
      }),
  }),

  // ============================================================================
  // CREATIVE LAB
  // ============================================================================
  creative: router({
    generateImage: protectedProcedure
      .input(z.object({
        prompt: z.string(),
        model: z.string().optional(),
        config: z.any().optional(),
        inputAssets: z.array(z.object({
          url: z.string(),
          type: z.enum(["image", "audio", "video", "document"]),
        })).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await generateImage({
          model: input.model || "stability-ai/stable-diffusion-xl",
          modality: "image",
          prompt: input.prompt,
          config: input.config,
          inputAssets: input.inputAssets,
        });

        // Save to creative assets
        const assetId = await createCreativeAsset(ctx.user.id, {
          name: input.prompt.slice(0, 100),
          assetType: "image",
          url: result.content.url,
          prompt: input.prompt,
          modelUsed: input.model,
          metadata: input.config,
        });

        return { ...result.content, assetId };
      }),

    listAssets: protectedProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        return await getCreativeAssets(ctx.user.id, input.limit);
      }),
  }),

  // ============================================================================
  // TELEMETRY & MONITORING
  // ============================================================================
  telemetry: router({
    events: protectedProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        return await getTelemetryEvents(ctx.user.id, input.limit);
      }),

    agentEvents: protectedProcedure
      .input(z.object({ agentId: z.number(), limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await getTelemetryEventsByAgent(input.agentId, input.limit);
      }),
  }),

  // ============================================================================
  // AI MODELS CATALOG
  // ============================================================================
  models: router({
    list: publicProcedure.query(() => {
      return Object.values(AI_MODELS);
    }),

    byCategory: publicProcedure
      .input(z.object({ category: z.string() }))
      .query(({ input }) => {
        return Object.values(AI_MODELS).filter(m => m.category === input.category);
      }),
  }),
});

export type AppRouter = typeof appRouter;
