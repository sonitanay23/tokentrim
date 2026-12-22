import { INTAKE_RESPONSE_SCHEMA, INTAKE_SYSTEM_PROMPT } from "./prompt";
import { LLM_TIMEOUT_MS, MAX_OUTPUT_TOKENS, OVERLOAD_RETRY_DELAYS_MS } from "./limits";

export interface LlmReply {
  text: string;
  inputTokens: number;
  outputTokens: number;
}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
}

/**
 * Asks Gemini to fill in the form. Throws on network errors, timeouts and non-200 replies.
 * Only a 503 ("high demand") is retried: it fails within a second and usually clears quickly.
 * The timeout covers all attempts together, so retrying never makes the user wait longer.
 */
export async function callGemini(description: string, apiKey: string, model: string): Promise<LlmReply> {
  const signal = AbortSignal.timeout(LLM_TIMEOUT_MS);
  const request = () => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    signal,
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: INTAKE_SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: description }] }],
      generationConfig: {
        temperature: 0,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        // JSON mode with a schema. (The newer responseFormat field rejected "application/json" in testing.)
        responseMimeType: "application/json",
        responseJsonSchema: INTAKE_RESPONSE_SCHEMA,
      },
    }),
  });

  let res = await request();
  for (const delay of OVERLOAD_RETRY_DELAYS_MS) {
    if (res.status !== 503) break;
    await new Promise((resolve) => setTimeout(resolve, delay));
    res = await request();
  }
  if (!res.ok) {
    // Keep the provider's error text (never our key) so failures can be debugged from the server log.
    const detail = (await res.text().catch(() => "")).slice(0, 500);
    throw new Error(`Gemini returned ${res.status}: ${detail}`);
  }
  const data = (await res.json()) as GeminiResponse;
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  return {
    text,
    inputTokens: data.usageMetadata?.promptTokenCount ?? 0,
    outputTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
  };
}
