import { createOpenRouterModel, getOpenRouterModels } from "@/lib/ai/openrouter-catalog";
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
  if (!models.some((model) => model.id === modelId)) {
    throw new Error("Selected model is not available in the OpenRouter account catalog");
  }
  return createOpenRouterModel(modelId);
}

export async function getTitleModel() {
  if (isTestEnvironment && myProvider) return myProvider.languageModel("title-model");
  const models = await getOpenRouterModels();
  const model = models.find((entry) => entry.isFree && entry.capabilities.tools) ?? models.find((entry) => entry.capabilities.tools) ?? models[0];
  if (!model) throw new Error("No OpenRouter models are available to generate titles");
  return createOpenRouterModel(model.id);
}
