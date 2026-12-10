import { createOpenRouterModel, getDefaultOpenRouterModel, getOpenRouterModels } from "@/lib/ai/openrouter-catalog";
import { isTestEnvironment } from "@/lib/constants";
import { customProvider } from "ai";

export const myProvider = isTestEnvironment
  ? (() => {
      const { chatModel, titleModel } = require("./models.mock");
      return customProvider({ languageModels: { "chat-model": chatModel, "title-model": titleModel } });
    })()
  : null;

export async function getLanguageModel(modelId: string) {
  if (isTestEnvironment && myProvider) return myProvider.languageModel(modelId);
  const models = await getOpenRouterModels();
  const requested = models.find((model) => model.id === modelId);
  if (requested) return createOpenRouterModel(requested.id);

  // Existing browsers/chats can still submit a retired model from an old cookie.
  // Route those requests to a catalog-confirmed model rather than OpenRouter's 404.
  const fallback = await getDefaultOpenRouterModel();
  if (fallback) {
    console.warn(`Requested model ${modelId} is no longer in OpenRouter's catalog; using ${fallback.id}.`);
    return createOpenRouterModel(fallback.id);
  }

  throw new Error("No chat model is currently available for this OpenRouter account. Open /api/models to inspect catalog access, then verify the key and available model credits in OpenRouter.");
}

export async function getTitleModel() {
  if (isTestEnvironment && myProvider) return myProvider.languageModel("title-model");
  const fallback = await getDefaultOpenRouterModel();
  if (!fallback) throw new Error("OpenRouter returned no usable text models. Check model access and credits, then reload the model picker.");
  return createOpenRouterModel(fallback.id);
}
