import "server-only";
import Anthropic from "@anthropic-ai/sdk";

import { aiProvider } from "./provider";

/** Die API-Schlüssel liegen nur in der Server-Umgebung (ANTHROPIC_API_KEY bzw. GEMINI_API_KEY), nie im Browser. */
export function aiConfigured(): boolean {
  return aiProvider() !== null;
}

const globalForAi = globalThis as unknown as { __mybrainAnthropic?: Anthropic };

export function anthropic(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY?.trim()) throw new Error("ANTHROPIC_API_KEY ist nicht gesetzt.");
  globalForAi.__mybrainAnthropic ??= new Anthropic({ maxRetries: 2, timeout: 10 * 60 * 1000 });
  return globalForAi.__mybrainAnthropic;
}
