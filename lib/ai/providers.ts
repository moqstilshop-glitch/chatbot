import { customProvider } from "ai";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { isTestEnvironment } from "../constants";
import { titleModel } from "./models";

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

export const myProvider = isTestEnvironment
  ? (() => {
      const { chatModel, titleModel: mockTitleModel } = require("./models.mock");
      return customProvider({
        languageModels: {
          "chat-model": chatModel,
          "title-model": mockTitleModel,
        },
      });
    })()
  : null;

function isOpenRouterModel(modelId: string) {
  return modelId.startsWith("openrouter/");
}

function stripPrefix(modelId: string) {
  return modelId.replace(/^openrouter\//, "");
}

export function getLanguageModel(modelId: string) {
  if (isTestEnvironment && myProvider) {
    return myProvider.languageModel(modelId);
  }

  if (isOpenRouterModel(modelId)) {
    return openrouter.chat(stripPrefix(modelId));
  }

  throw new Error(`Unsupported model: ${modelId}`);
}

export function getTitleModel() {
  if (isTestEnvironment && myProvider) {
    return myProvider.languageModel("title-model");
  }

  return openrouter.chat(titleModel.id.replace(/^openrouter\//, ""));
}
