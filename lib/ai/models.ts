export const DEFAULT_CHAT_MODEL = "google/gemini-4-hydrogen";

export const titleModel = {
  description: "Fast model for title generation",
  id: "google/gemini-4-hydrogen",
  name: "Gemini 4 Hydrogen",
  provider: "google",
};

export type ModelCapabilities = {
  tools: boolean;
  vision: boolean;
  reasoning: boolean;
};

export type ChatModel = {
  id: string;
  name: string;
  provider: string;
  description: string;
  reasoningEffort?: "none" | "minimal" | "low" | "medium" | "high";
  capabilities?: ModelCapabilities;
};

export const chatModels: ChatModel[] = [
  {
    description: "Fast Gemini model with vision and tools",
    id: "google/gemini-4-hydrogen",
    name: "Gemini 4 Hydrogen",
    provider: "google",
  },
  {
    description: "OpenRouter fallback with text + tools",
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

export const allowedModelIds = new Set(chatModels.map((m) => m.id));

export const modelsByProvider = chatModels.reduce(
  (acc, model) => {
    if (!acc[model.provider]) {
      acc[model.provider] = [];
    }
    acc[model.provider].push(model);
    return acc;
  },
  {} as Record<string, ChatModel[]>
);

export type ModelAvailability = "healthy" | "impacted" | "unknown";

export async function getCapabilities(): Promise<
  Record<string, ModelCapabilities>
> {
  return {
    "google/gemini-4-hydrogen": { reasoning: true, tools: true, vision: true },
    "openrouter/deepseek/deepseek-chat": {
      reasoning: true,
      tools: true,
      vision: false,
    },
    "openrouter/qwen/qwen2.5-vl-72b-instruct": {
      reasoning: false,
      tools: true,
      vision: true,
    },
  };
}

export async function getAllGatewayModels(): Promise<
  Array<ChatModel & { capabilities: ModelCapabilities }>
> {
  const capabilities = await getCapabilities();

  return chatModels.map((model) => ({
    ...model,
    capabilities: capabilities[model.id] ?? {
      reasoning: false,
      tools: false,
      vision: false,
    },
  }));
}

export async function getModelAvailability(
  modelId: string
): Promise<ModelAvailability> {
  return allowedModelIds.has(modelId) ? "healthy" : "unknown";
}
