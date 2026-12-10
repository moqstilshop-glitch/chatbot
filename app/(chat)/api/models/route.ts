import { getDefaultOpenRouterModel, getOpenRouterModels } from "@/lib/ai/openrouter-catalog";

export async function GET() {
  try {
    const models = await getOpenRouterModels();
    const free = models.filter((model) => model.isFree);
    const ordered = free.length ? [...free, ...models.filter((model) => !model.isFree)] : models;
    return Response.json({
      models: ordered,
      capabilities: Object.fromEntries(ordered.map((model) => [model.id, model.capabilities])),
      defaultModelId: (await getDefaultOpenRouterModel())?.id ?? ordered[0]?.id,
      source: "openrouter-user",
    }, { headers: { "Cache-Control": "private, max-age=300" } });
  } catch (error) {
    console.error("OpenRouter catalog request failed", error);
    return Response.json({ error: "Unable to load OpenRouter models. Check the API key and try again." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
