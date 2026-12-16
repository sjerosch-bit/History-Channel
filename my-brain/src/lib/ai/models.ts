/**
 * Modelle, Stufen und Preise. Kein "server-only": die Oberfläche zeigt Namen und Preise an.
 * Preise in US-Dollar pro 1 Mio. Tokens (Stand Dezember 2026, Anthropic-Preisliste).
 */
export type Tier = "easy" | "simple" | "complex";
export type ModelChoice = "auto" | "haiku" | "sonnet" | "opus";
export type Effort = "low" | "medium" | "high";

export const TIERS: Record<Tier, { model: string; name: string; label: string; effort: Effort; fallbacks: boolean }> = {
  // Ganz einfache, alltägliche Fragen.
  easy: { model: "claude-haiku-5-5", name: "Haiku", label: "ganz einfache Frage", effort: "low", fallbacks: false },
  // Wirklich einfache Fragen.
  simple: { model: "claude-sonnet-5-5", name: "Sonnet", label: "einfache Frage", effort: "low", fallbacks: true },
  // Alles Anspruchsvolle – und alles, was nicht eindeutig einfach ist.
  complex: { model: "claude-opus-5-5", name: "Opus", label: "anspruchsvolle Frage", effort: "high", fallbacks: true },
};

export const CHOICE_TIER: Record<Exclude<ModelChoice, "auto">, Tier> = { haiku: "easy", sonnet: "simple", opus: "complex" };

export const MODEL_CHOICES: { value: ModelChoice; label: string; hint: string }[] = [
  { value: "auto", label: "Automatisch", hint: "Haiku für ganz einfache, Sonnet für einfache, Opus für anspruchsvolle Fragen" },
  { value: "haiku", label: "Haiku", hint: "am günstigsten, für kurze Faktenfragen" },
  { value: "sonnet", label: "Sonnet", hint: "mittlerer Preis" },
  { value: "opus", label: "Opus", hint: "am gründlichsten, am teuersten" },
];

export const ROUTER_MODEL = TIERS.easy.model;

type Price = { input: number; output: number; cacheRead: number; cacheWrite: number };

/** Auch die Ausweichmodelle der serverseitigen Fallback-Kette, damit deren Kosten richtig zählen. */
export const PRICES: Record<string, Price> = {
  "claude-opus-5-5": { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 },
  "claude-sonnet-5-5": { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
  "claude-opus-5": { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 },
  "claude-opus-4-8": { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 },
  "claude-sonnet-5": { input: 2, output: 10, cacheRead: 0.2, cacheWrite: 2.5 },
};
/** Unbekanntes Modell → teuerster Preis (lieber zu hoch als zu niedrig zählen). */
const MOST_EXPENSIVE: Price = { input: 5, output: 25, cacheRead: 0.5, cacheWrite: 6.25 };

/** Gemini im kostenlosen Kontingent von Google AI Studio: keine Kosten. */
const FREE: Price = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };

export function priceFor(model: string): Price {
  if (model.startsWith("gemini")) return FREE;
  const base = model.replace(/-\d{8}$/, "");
  return PRICES[base] ?? MOST_EXPENSIVE;
}

export type Usage = { input: number; output: number; cacheRead: number; cacheWrite: number };
export const emptyUsage = (): Usage => ({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });

export function costUsd(model: string, u: Usage): number {
  const p = priceFor(model);
  return (u.input * p.input + u.output * p.output + u.cacheRead * p.cacheRead + u.cacheWrite * p.cacheWrite) / 1_000_000;
}

export function modelName(model: string): string {
  if (model.startsWith("gemini")) {
    return model.replace(/^gemini-/, "Gemini ").replace(/-latest$/, "").replace(/-/g, " ").replace(/\b(flash|pro|lite)\b/g, (w) => w[0].toUpperCase() + w.slice(1));
  }
  const m = model.match(/claude-(haiku|sonnet|opus)-([\d-]+?)(?:-\d{8})?$/);
  if (!m) return model;
  return `${m[1][0].toUpperCase()}${m[1].slice(1)} ${m[2].replace(/-/g, ".")}`;
}

export function formatUsd(v: number): string {
  if (v > 0 && v < 0.01) return "< 0,01 $";
  return `${v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;
}

/** Höchste Ausgabelänge einer Antwort. */
export const ANSWER_MAX_TOKENS = 16000;

/** Ungünstigster Fall einer Antwort – nur wenn dieser ins Restbudget passt, wird gefragt. */
export function worstCaseUsd(tier: Tier, inputChars: number): number {
  const model = TIERS[tier].model;
  const p = TIERS[tier].fallbacks ? MOST_EXPENSIVE : priceFor(model);
  const inputTokens = Math.ceil(inputChars / 2.5) + 3000;
  return (inputTokens * p.input + ANSWER_MAX_TOKENS * p.output) / 1_000_000;
}
