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

const FREE_PROVIDER_SUFFIX = ":free";

function isFreeModel(model: OpenRouterModel) {
  if (model.id.endsWith(FREE_PROVIDER_SUFFIX)) return true;
  const pricing = model.pricing;
  if (!pricing) return false;
  return [pricing.prompt, pricing.completion, pricing.image, pricing.request]
    .filter((value) => value !== undefined)
    .every((value) => Number(value) === 0);
}

export async function GET(request: Request) {
  const headers = {
    "Cache-Control": "public, max-age=300, s-maxage=300",
  };

  const fallbackCapabilities = await getCapabilities();
  const fallbackModels = await getAvailableModels();
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return Response.json(
      {
        capabilities: fallbackCapabilities,
        models: fallbackModels,
        source: "fallback",
        warning: "OPENROUTER_API_KEY is not configured",
      },
      { headers }
    );
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/models/user", {
      headers: { Authorization: `Bearer ${apiKey}` },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`OpenRouter models request failed: ${response.status}`);
    }

    const payload = await response.json() as { data?: OpenRouterModel[] };
    const catalog = payload.data ?? [];

    const textAndImageModels = catalog.filter((model) => {
      const inputs = model.architecture?.input_modalities ?? ["text"];
      const outputs = model.architecture?.output_modalities ?? ["text"];
      return outputs.includes("text") && inputs.length > 0;
    });

    const models = textAndImageModels.map((model) => {
      const owner = model.id.split("/")[0] ?? "openrouter";
      const vision = (model.architecture?.input_modalities ?? []).includes("image");
      const tools = (model.supported_parameters ?? []).includes("tools") ||
        (model.supported_parameters ?? []).includes("tool_choice");
      const reasoning = (model.supported_parameters ?? []).includes("reasoning") ||
        (model.supported_parameters ?? []).includes("include_reasoning");

      return {
        id: `openrouter/${model.id}`,
        name: model.name ?? model.id,
        provider: owner,
        description: model.description ?? "OpenRouter model",
        contextLength: model.context_length,
        isFree: isFreeModel(model),
        pricing: model.pricing,
        capabilities: { tools, vision, reasoning },
      };
    });

    const capabilities = Object.fromEntries(
      models.map((model) => [model.id, model.capabilities])
    );

    return Response.json(
      { capabilities, models, source: "openrouter-user", user: true },
      { headers }
    );
  } catch {
    return Response.json(
      {
        capabilities: fallbackCapabilities,
        models: fallbackModels,
        source: "fallback",
        warning: "OpenRouter model discovery is unavailable",
      },
      { headers }
    );
  }
}
