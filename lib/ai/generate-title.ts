import { generateText } from "ai";
import { getTitleModel } from "@/lib/ai/providers";
import { getTextFromMessage } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";

const MAX_TITLE_PROMPT_LENGTH = 400;

export async function generateTitleFromUserMessage({
  message,
}: {
  message: ChatMessage;
}) {
  const { text } = await generateText({
    model: getTitleModel(),
    prompt: getTextFromMessage(message).slice(0, MAX_TITLE_PROMPT_LENGTH),
  });

  return text;
}
