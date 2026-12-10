import { customProvider } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { isTestEnvironment } from "../constants";
import { titleModel } from "./models";

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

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

function isGoogleModel(modelId: string) {
  return modelId.startsWith("google/");
}

function isOpenRouterModel(modelId: string) {
  return modelId.startsWith("openrouter/");
}

function stripPrefix(modelId: string) {
  return modelId.replace(/^google\//, "").replace(/^openrouter\//, "");
}

export function getLanguageModel(modelId: string) {
  if (isTestEnvironment && myProvider) {
    return myProvider.languageModel(modelId);
  }

  if (isGoogleModel(modelId)) {
    return google.languageModel(stripPrefix(modelId));
  }

  if (isOpenRouterModel(modelId)) {
    return openrouter.languageModel(stripPrefix(modelId));
  }

  return google.languageModel("gemini-4-hydrogen");
}

export function getTitleModel() {
  if (isTestEnvironment && myProvider) {
    return myProvider.languageModel("title-model");
  }

  return google.languageModel(titleModel.id.replace(/^google\//, ""));
}
