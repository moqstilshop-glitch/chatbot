import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { cache } from "react";

export type CatalogModel = {
  id: string;
  name: string;
  description: string;
  provider: string;
  contextLength?: number;
  isFree: boolean;
  pricing?: { completion?: string; image?: string; prompt?: string; request?: string };
  capabilities: { tools: boolean; vision: boolean; reasoning: boolean };
};

type OpenRouterModel = {
  id: string;
  name?: string;
  description?: string;
  context_length?: number;
  pricing?: CatalogModel["pricing"];
  architecture?: { input_modalities?: string[]; output_modalities?: string[] };
  supported_parameters?: string[];
};

export const getOpenRouterModels = cache(async (): Promise<CatalogModel[]> => {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OpenRouter is not configured. Add OPENROUTER_API_KEY in Vercel → Project Settings → Environment Variables, then redeploy.");

  const response = await fetch("https://openrouter.ai/api/v1/models/user", {
    headers: { Authorization: `Bearer ${apiKey}` },
    next: { revalidate: 300 },
  });
  if (!response.ok) throw new Error(`OpenRouter model catalog request failed (${response.status}). Verify that OPENROUTER_API_KEY is valid and the account has model access.`);

  const payload = (await response.json()) as { data?: OpenRouterModel[] };
  return (payload.data ?? []).flatMap((model) => {
    const input = model.architecture?.input_modalities ?? ["text"];
    const output = model.architecture?.output_modalities ?? ["text"];
    if (!input.includes("text") || !output.includes("text")) return [];

    const parameters = model.supported_parameters ?? [];
    const pricing = model.pricing;
    const priceFields = pricing ? Object.values(pricing).filter((value) => value !== undefined) : [];
    const isFree = model.id.endsWith(":free") || (priceFields.length > 0 && priceFields.every((value) => Number(value) === 0));

    return [{
      id: `openrouter/${model.id}`,
      name: model.name ?? model.id,
      description: model.description ?? "OpenRouter model",
      provider: model.id.split("/")[0] ?? "openrouter",
      contextLength: model.context_length,
      isFree,
      pricing,
      capabilities: {
        tools: parameters.includes("tools") || parameters.includes("tool_choice"),
        vision: input.includes("image"),
        reasoning: parameters.includes("reasoning") || parameters.includes("include_reasoning"),
      },
    }];
  });
});

export async function getDefaultOpenRouterModel() {
  const models = await getOpenRouterModels();
  return models.find((model) => model.isFree && model.capabilities.tools && model.capabilities.vision)
    ?? models.find((model) => model.isFree && model.capabilities.tools)
    ?? models.find((model) => model.capabilities.tools)
    ?? models[0];
}

export function createOpenRouterModel(modelId: string) {
  if (!modelId.startsWith("openrouter/")) throw new Error("Unsupported model provider. Choose a model listed in the model picker.");
  return createOpenRouter({ apiKey: process.env.OPENROUTER_API_KEY }).chat(modelId.slice("openrouter/".length));
}
