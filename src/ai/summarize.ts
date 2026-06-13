import { anthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText, type LanguageModel } from "ai";
import { appConfig } from "@/../template.config";

function isTestEnv() {
  return (
    process.env.NODE_ENV === "test" ||
    process.env.VITEST ||
    process.env.PLAYWRIGHT
  );
}

function getModel(): LanguageModel {
  const { provider, model, ollamaBaseUrl } = appConfig.ai;
  switch (provider) {
    case "anthropic":
      return anthropic(model);
    case "openai":
      return createOpenAI({})(model);
    case "ollama":
      // Ollama exposes an OpenAI-compatible API
      return createOpenAI({ baseURL: ollamaBaseUrl, apiKey: "ollama" })(model);
  }
}

/**
 * Generates a 1-2 sentence AI summary for an item.
 */
export async function summarizeItem(
  title: string,
  content: string,
): Promise<string> {
  if (isTestEnv()) return "This is a test summary.";
  if (!content?.trim()) throw new Error("Content is required to summarise.");

  const { text } = await generateText({
    model: getModel(),
    system: appConfig.ai.summarySystemPrompt,
    prompt: appConfig.ai.summaryPrompt(title, content),
  });

  return text.trim();
}

// ── Legacy alias kept for backwards compatibility during migration ──────────
export { summarizeItem as summarizeArticle };
