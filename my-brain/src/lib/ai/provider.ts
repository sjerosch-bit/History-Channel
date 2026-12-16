/**
 * Welche KI beantwortet Fragen? Kein "server-only": nur Namen, keine Schlüssel.
 * AI_PROVIDER (anthropic | gemini) gewinnt; sonst der Anbieter, dessen Schlüssel gesetzt ist (Claude zuerst).
 */
export type Provider = "anthropic" | "gemini";

export function aiProvider(): Provider | null {
  const e = process.env;
  const has = (k: string) => Boolean(e[k]?.trim());
  const forced = e.AI_PROVIDER?.trim().toLowerCase();
  if (forced === "gemini") return has("GEMINI_API_KEY") ? "gemini" : null;
  if (forced === "anthropic" || forced === "claude") return has("ANTHROPIC_API_KEY") ? "anthropic" : null;
  if (has("ANTHROPIC_API_KEY")) return "anthropic";
  if (has("GEMINI_API_KEY")) return "gemini";
  return null;
}

export const PROVIDER_LABEL: Record<Provider, string> = { anthropic: "Claude", gemini: "Gemini" };
