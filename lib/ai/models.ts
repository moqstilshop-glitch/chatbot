export type OpenRouterModelPricing = {
  completion?: string;
  image?: string;
  prompt?: string;
  request?: string;
};

export type ChatModel = {
  id: string;
  name: string;
  provider: string;
  description: string;
  contextLength?: number;
  isFree?: boolean;
  pricing?: OpenRouterModelPricing;
  reasoningEffort?: "none" | "minimal" | "low" | "medium" | "high";
  capabilities?: ModelCapabilities;
};

export type ModelCapabilities = {
  tools: boolean;
  vision: boolean;
  reasoning: boolean;
};

export const DEFAULT_CHAT_MODEL = "openrouter/google/gemini-2.5-flash";

export const titleModel = {
  description: "Fast Gemini model for title generation",
  id: "openrouter/google/gemini-2.5-flash",
  name: "Gemini 2.5 Flash",
  provider: "openrouter",
};

export const chatModels: ChatModel[] = [
  {
    description: "Fast Gemini model with vision and tools",
    id: "openrouter/google/gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    provider: "openrouter",
  },
  {
    description: "OpenRouter fallback with text and tools",
    id: "openrouter/deepseek/deepseek-chat",
    name: "DeepSeek Chat",
    provider: "openrouter",
  },
  {
    description: "OpenRouter vision-capable model",
    id: "openrouter/qwen/qwen2.5-vl-72b-instruct",
    name: "Qwen2.5 VL 72B Instruct",
    provider: "openrouter",
  },
];

export const isDemo = process.env.IS_DEMO === "1";

export function getActiveModels(): ChatModel[] {
  return chatModels;
}

export const allowedModelIds = new Set(chatModels.map((model) => model.id));

export type ModelAvailability = "healthy" | "impacted" | "unknown";

export async function getCapabilities(): Promise<Record<string, ModelCapabilities>> {
  return {
    "openrouter/google/gemini-2.5-flash": { reasoning: true, tools: true, vision: true },
    "openrouter/deepseek/deepseek-chat": { reasoning: true, tools: true, vision: false },
    "openrouter/qwen/qwen2.5-vl-72b-instruct": { reasoning: false, tools: true, vision: true },
  };
}

export async function getAvailableModels(): Promise<
  Array<ChatModel & { capabilities: ModelCapabilities }>
> {
  const capabilities = await getCapabilities();
  return chatModels.map((model) => ({
    ...model,
    capabilities:
      capabilities[model.id] ?? {
        reasoning: false,
        tools: false,
        vision: false,
      },
  }));
}

export async function getModelAvailability(modelId: string): Promise<ModelAvailability> {
  return allowedModelIds.has(modelId) ? "healthy" : "unknown";
}
