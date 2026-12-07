import "server-only";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type Anthropic from "@anthropic-ai/sdk";
import { ROUTER_MODEL, emptyUsage, type Tier, type Usage } from "./models";
import { naiveTerms } from "./retrieval";

const RouteSchema = z.object({
  tier: z.enum(["easy", "simple", "complex"]),
  search_terms: z.array(z.string()),
});

const ROUTER_SYSTEM = `Du sortierst Fragen einer Schülerin bzw. eines Schülers der gymnasialen Oberstufe (Abitur) ein und lieferst Suchbegriffe für ihre eigenen Unterlagen.

tier – wie schwierig ist die Frage?
- "easy": nur ganz einfache, alltägliche Fragen mit einer kurzen, eindeutigen Antwort: ein Datum, eine Jahreszahl, ein Name, die Definition eines einzelnen Begriffs, eine Vokabel, eine kurze Faktenfrage.
- "simple": wirklich einfache Fragen, die eine kurze Erklärung brauchen, aber kein Abwägen: einen einzelnen Sachverhalt in wenigen Sätzen erklären, eine kurze Aufzählung, eine Seite kurz zusammenfassen.
- "complex": alles andere – Analyse, Vergleich, Bewertung, Erörterung, Ursachen und Folgen, Zusammenhänge über mehrere Themen, Rechenwege und Beweise, Aufgaben im Stil einer Abiturprüfung, Klausurvorbereitung, lange Zusammenfassungen, Interpretation von Quellen oder Texten.
Im Zweifel immer die höhere Stufe wählen. "simple" nur, wenn die Frage wirklich einfach ist; "easy" nur, wenn sie ganz einfach ist.

search_terms – 3 bis 10 deutsche Suchbegriffe für eine Volltextsuche in den Unterlagen: die Fachbegriffe, Namen und Jahreszahlen aus der Frage, dazu wichtige Synonyme und Grundformen (z. B. "Inflation", "Hyperinflation", "1923"). Keine Füllwörter. Bei Rückfragen auch Begriffe aus dem bisherigen Gespräch.`;

export type Route = { tier: Tier; terms: string[]; usage: Usage; model: string; ok: boolean };

/** Ordnet die Frage mit Haiku ein. Fällt das aus, gilt die höchste Stufe (Opus) und es wird nach Wörtern der Frage gesucht. */
export async function routeQuestion(client: Anthropic, question: string, context: string): Promise<Route> {
  const content = context ? `Bisheriges Gespräch (gekürzt):\n${context}\n\nNeue Frage:\n${question}` : question;
  try {
    const msg = await client.messages.parse({
      model: ROUTER_MODEL,
      max_tokens: 1024,
      system: ROUTER_SYSTEM,
      messages: [{ role: "user", content }],
      output_config: { effort: "low", format: zodOutputFormat(RouteSchema) },
    });
    const usage = usageOf(msg.usage);
    const parsed = msg.parsed_output;
    if (!parsed) return { tier: "complex", terms: naiveTerms(question), usage, model: msg.model, ok: false };
    const terms = [...parsed.search_terms.slice(0, 12), ...naiveTerms(question)];
    return { tier: parsed.tier, terms, usage, model: msg.model, ok: true };
  } catch (err) {
    console.error("Einordnung der Frage fehlgeschlagen:", err instanceof Error ? err.message : err);
    return { tier: "complex", terms: naiveTerms(question), usage: emptyUsage(), model: ROUTER_MODEL, ok: false };
  }
}

export function usageOf(u: { input_tokens?: number | null; output_tokens?: number | null; cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null } | null | undefined): Usage {
  return {
    input: u?.input_tokens ?? 0,
    output: u?.output_tokens ?? 0,
    cacheRead: u?.cache_read_input_tokens ?? 0,
    cacheWrite: u?.cache_creation_input_tokens ?? 0,
  };
}
