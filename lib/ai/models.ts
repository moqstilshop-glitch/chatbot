export type ModelCapabilities = {
  tools: boolean;
  vision: boolean;
  reasoning: boolean;
};

export type ModelPricing = {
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
  pricing?: ModelPricing;
  reasoningEffort?: "none" | "minimal" | "low" | "medium" | "high";
  capabilities?: ModelCapabilities;
};

// This is only a fallback when OpenRouter's catalog is unreachable.
export const DEFAULT_CHAT_MODEL = "openrouter/google/gemini-2.5-flash";

export const titleModel = {
  description: "Fast model for title generation",
  id: DEFAULT_CHAT_MODEL,
  name: "Default OpenRouter model",
  provider: "openrouter",
};

export const chatModels: ChatModel[] = [
  {
    description: "OpenRouter model; actual availability is loaded from OpenRouter",
    id: DEFAULT_CHAT_MODEL,
    name: "Default OpenRouter model",
    provider: "openrouter",
    capabilities: { reasoning: false, tools: true, vision: false },
  },
];

export const isDemo = process.env.IS_DEMO === "1";

export function getActiveModels(): ChatModel[] {
  return chatModels;
}

// OpenRouter IDs are validated against the authenticated catalog at request time.
export const allowedModelIds = new (class extends Set<string> {
  override has(modelId: string) {
    return super.has(modelId) || modelId.startsWith("openrouter/");
  }
})(chatModels.map((model) => model.id));

export type ModelAvailability = "healthy" | "impacted" | "unknown";

export async function getCapabilities(): Promise<Record<string, ModelCapabilities>> {
  return Object.fromEntries(
    chatModels.map((model) => [model.id, model.capabilities ?? { reasoning: false, tools: false, vision: false }])
  );
}

export async function getAvailableModels(): Promise<Array<ChatModel & { capabilities: ModelCapabilities }>> {
  const capabilities = await getCapabilities();
  return chatModels.map((model) => ({
    ...model,
    capabilities: capabilities[model.id] ?? { reasoning: false, tools: false, vision: false },
  }));
}

export async function getModelAvailability(modelId: string): Promise<ModelAvailability> {
  return allowedModelIds.has(modelId) ? "healthy" : "unknown";
}
