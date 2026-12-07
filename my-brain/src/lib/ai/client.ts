import "server-only";
import Anthropic from "@anthropic-ai/sdk";

/** Der API-Schlüssel liegt nur in der Server-Umgebung (ANTHROPIC_API_KEY), nie im Browser. */
export function aiConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

const globalForAi = globalThis as unknown as { __mybrainAnthropic?: Anthropic };

export function anthropic(): Anthropic {
  if (!aiConfigured()) throw new Error("ANTHROPIC_API_KEY ist nicht gesetzt.");
  globalForAi.__mybrainAnthropic ??= new Anthropic({ maxRetries: 2, timeout: 10 * 60 * 1000 });
  return globalForAi.__mybrainAnthropic;
}
