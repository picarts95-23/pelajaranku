/**
 * Cloudflare Workers AI (REST) — free fallback when Gemini is rate-limited.
 * Needs two Secrets on the Cloudflare Worker:
 *   CLOUDFLARE_ACCOUNT_ID  and  CLOUDFLARE_AI_TOKEN (API token with "Workers AI" permission).
 * Optional: CLOUDFLARE_AI_MODEL (default below).
 */
const DEFAULT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

export function cloudflareAiConfigured(): boolean {
  return !!(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_AI_TOKEN);
}

export async function cloudflareChat(opts: {
  system: string;
  messages: { role: "user" | "assistant"; content: string }[];
  maxTokens?: number;
}): Promise<string> {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_AI_TOKEN;
  if (!account || !token) throw new Error("AI_UNAVAILABLE");
  const model = process.env.CLOUDFLARE_AI_MODEL || DEFAULT_MODEL;
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      messages: [{ role: "system", content: opts.system }, ...opts.messages],
      max_tokens: opts.maxTokens ?? 2048,
    }),
  });
  if (res.status === 429) throw new Error("RATE_LIMIT");
  if (!res.ok) {
    console.error("cloudflare-ai", res.status, (await res.text()).slice(0, 300));
    // Free daily quota exhausted is reported as an error status by Cloudflare.
    throw new Error(res.status === 401 || res.status === 403 ? "AI_AUTH" : "AI_ERROR");
  }
  const json = (await res.json()) as { result?: { response?: unknown }; success?: boolean };
  const r = json.result?.response;
  if (typeof r === "string") return r.trim();
  if (r && typeof r === "object") return JSON.stringify(r);
  return "";
}

/** Pull the first JSON object out of a model reply (handles ```json fences / chatter). */
export function extractJson(text: string): any {
  const a = text.indexOf("{");
  const b = text.lastIndexOf("}");
  if (a < 0 || b <= a) return {};
  try { return JSON.parse(text.slice(a, b + 1)); } catch { return {}; }
}
