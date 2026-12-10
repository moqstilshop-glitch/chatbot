import { getAvailableModels, getCapabilities } from "@/lib/ai/models";

type OpenRouterModel = {
  id: string;
  name?: string;
  description?: string;
  context_length?: number;
  pricing?: {
    prompt?: string;
    completion?: string;
    image?: string;
    request?: string;
  };
  architecture?: {
    input_modalities?: string[];
    output_modalities?: string[];
  };
  supported_parameters?: string[];
};

function isFreeModel(model: OpenRouterModel) {
  if (model.id.endsWith(":free")) return true;
  if (!model.pricing) return false;
  return [model.pricing.prompt, model.pricing.completion, model.pricing.image, model.pricing.request]
    .filter((value) => value !== undefined)
    .every((value) => Number(value) === 0);
}

export async function GET() {
  const fallback = await getAvailableModels();
  const fallbackCapabilities = await getCapabilities();
  const apiKey = process.env.OPENROUTER_API_KEY;
  const headers = { "Cache-Control": "public, max-age=300, s-maxage=300" };

  if (!apiKey) {
    return Response.json({
      capabilities: fallbackCapabilities,
      models: fallback,
      source: "fallback",
      warning: "OPENROUTER_API_KEY is not configured",
    }, { headers });
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/models/user", {
      headers: { Authorization: `Bearer ${apiKey}` },
      cache: "no-store",
    });

    if (!response.ok) throw new Error(`OpenRouter models request failed: ${response.status}`);

    const payload = await response.json() as { data?: OpenRouterModel[] };
    const catalog = payload.data ?? [];

    const usable = catalog.filter((model) => {
      const inputs = model.architecture?.input_modalities ?? ["text"];
      const outputs = model.architecture?.output_modalities ?? ["text"];
      return outputs.includes("text") && inputs.length > 0;
    });

    if (usable.length === 0) throw new Error("OpenRouter returned no usable models");

    const models = usable.map((model) => {
      const owner = model.id.split("/")[0] ?? "openrouter";
      const parameters = model.supported_parameters ?? [];
      const capabilities = {
        tools: parameters.includes("tools") || parameters.includes("tool_choice"),
        vision: (model.architecture?.input_modalities ?? []).includes("image"),
        reasoning: parameters.includes("reasoning") || parameters.includes("include_reasoning"),
      };

      return {
        id: `openrouter/${model.id}`,
        name: model.name ?? model.id,
        provider: owner,
        description: model.description ?? "OpenRouter model",
        contextLength: model.context_length,
        isFree: isFreeModel(model),
        pricing: model.pricing,
        capabilities,
      };
    });

    const freeModels = models.filter((model) => model.isFree);
    const modelList = freeModels.length > 0
      ? [...freeModels, ...models.filter((model) => !model.isFree)]
      : models;

    const capabilities = Object.fromEntries(
      modelList.map((model) => [model.id, model.capabilities])
    );

    return Response.json({
      capabilities,
      models: modelList,
      source: "openrouter-user",
      user: true,
    }, { headers });
  } catch {
    return Response.json({
      capabilities: fallbackCapabilities,
      models: fallback,
      source: "fallback",
      warning: "OpenRouter model discovery is unavailable",
    }, { headers });
  }
}
