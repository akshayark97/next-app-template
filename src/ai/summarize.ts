// import { generateText } from "ai";

function isTestEnv() {
  return (
    process.env.NODE_ENV === "test" ||
    process.env.VITEST ||
    process.env.PLAYWRIGHT
  );
}

// export async function summarizeArticle(
//   title: string,
//   article: string,
// ): Promise<string> {
//   if (isTestEnv()) {
//     return "This is a test summary.";
//   }
//   if (!article || !article.trim()) {
//     throw new Error("Article content is required to generate a summary.");
//   }
//   const prompt = `Summarize the following wiki article in 1-2 concise sentences. Focus on the main idea and the most important details a reader should remember. Do not add opinions or unrelated information. Your goal is inform users of what the gist of a wiki article is so they can decide if they want to read more or not.\n\n<title>\n${title}</title>\n\n<wiki_content>\n${article}</wiki_content>`;
//   const { text } = await generateText({
//     model: "openai/gpt-5-nano",
//     system: "You are an assistant that writes concise factual summaries.",
//     prompt,
//   });
//   return (text ?? "").trim();
// }

// export default summarizeArticle;

/** ################################################################################## */

// comment below when you have actual llm api integration working, this is just a placeholder to avoid errors in the rest of the app until we have that set up
/** Local Ollama gemma 3 integration */
export async function summarizeArticle(
  title: string,
  article: string,
): Promise<string> {
  if (isTestEnv()) {
    return "This is a test summary.";
  }
  if (!article || !article.trim()) {
    throw new Error("Article content is required to generate a summary.");
  }

  const prompt = `Summarize the following wiki article in 1-2 concise sentences. Focus on the main idea and the most important details a reader should remember. Do not add opinions or unrelated information. Your goal is inform users of what the gist of a wiki article is so they can decide if they want to read more or not.\n\n<title>\n${title}</title>\n\n<wiki_content>\n${article}</wiki_content>`;
  const response = await fetch("http://localhost:11434/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gemma3",
      messages: [{ role: "user", content: prompt }],
      stream: false, // important, otherwise response is streaming NDJSON
    }),
  });

  const data = await response.json();
  return data.message.content.trim();
}
