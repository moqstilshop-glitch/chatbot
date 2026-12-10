import { getTextFromMessage } from "@/lib/ai/utils";
import { getTitleModel } from "@/lib/ai/models";
import { generateText } from "ai";

const MAX_TITLE_PROMPT_LENGTH = 400;

export async function generateTitle(message: string) {
  const { text } = await generateText({
    model: getTitleModel(),
    prompt: getTextFromMessage(message).slice(0, MAX_TITLE_PROMPT_LENGTH),
  });

  return text;
}
