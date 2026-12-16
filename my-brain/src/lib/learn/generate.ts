import "server-only";
import { z } from "zod";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type Anthropic from "@anthropic-ai/sdk";
import { documentBlocks } from "../ai/answer";
import { ANSWER_MAX_TOKENS, TIERS, costUsd, type Tier, type Usage } from "../ai/models";
import type { SourceRef } from "../ai/format";
import { usageOf } from "../ai/router";
import type { Source } from "../ai/retrieval";
import { quoteFound, type Material } from "./material";
import { generateGeminiJson } from "../ai/gemini";

/** Ausgabelänge für Karteikarten/Abfragen (ohne Streaming erlaubt). */
export const STRUCTURED_MAX_TOKENS = 12000;

const RULES = `Regeln: Die Unterlagen haben Vorrang. Erfinde keine Quellen, Seitenzahlen oder Zitate. Antworte auf Deutsch, auf dem Niveau der gymnasialen Oberstufe (Abitur).`;

// ---------- Lernzettel (Streaming mit Belegen, Format wie Antworten) ----------

export const SUMMARY_SYSTEM = `Du bist MY BRAIN, Lernbegleiter für die gymnasiale Oberstufe. Du schreibst Lernzettel zur Abiturvorbereitung.

1. Grundlage sind ausschließlich die beigefügten Dokumente aus den eigenen Unterlagen. Belege jede Aussage mit einem Zitat aus dem passenden Dokument.
2. Aufbau: kurze Einleitung (1–2 Sätze), dann Zwischenüberschriften mit "## " und knappe Listenpunkte mit "- ": zentrale Begriffe (fett mit **…**), Daten, Zusammenhänge, Ursachen und Folgen. Am Ende "## Merke" mit den 3–5 wichtigsten Punkten.
3. Fehlt etwas Wichtiges für das Verständnis, darfst du es knapp ergänzen. Jeder solche Absatz oder Listenpunkt beginnt mit "[Allgemeinwissen]".
4. Keine Tabellen, kein HTML, keine Quellenangaben im Text (die Belege werden automatisch angezeigt).`;

export function buildSummaryRequest(tier: Tier, m: Material) {
  const t = TIERS[tier];
  return {
    model: t.model,
    max_tokens: ANSWER_MAX_TOKENS,
    system: SUMMARY_SYSTEM,
    messages: [{
      role: "user" as const,
      content: [...documentBlocks(m.sources), { type: "text" as const, text: `Erstelle einen Lernzettel zu „${m.label}“ aus diesen ${m.sources.length} Seiten meiner Unterlagen.` }],
    }],
    output_config: { effort: t.effort },
    ...(t.fallbacks ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
  };
}

// ---------- Karteikarten und Abfragen (strukturierte Ausgabe) ----------

const CardsSchema = z.object({
  cards: z.array(z.object({
    front: z.string(),
    back: z.string(),
    source: z.number().int(),
    quote: z.string(),
  })),
});

const QuizSchema = z.object({
  questions: z.array(z.object({
    question: z.string(),
    options: z.array(z.string()),
    correct: z.number().int(),
    explanation: z.string(),
    source: z.number().int(),
    quote: z.string(),
  })),
});

export type CardDraft = { front: string; back: string; source: CardSource | null; general: boolean };
export type CardSource = SourceRef & { quote: string; verified: boolean };
export type QuizQuestion = { question: string; options: string[]; correct: number; explanation: string; source: CardSource | null; general: boolean };

/** Unterlagen als nummerierter Text (für strukturierte Ausgaben, die keine Citations unterstützen). */
export function numberedMaterial(sources: Source[]): string {
  return sources
    .map((s) => `[Quelle ${s.n}] ${s.documentTitle} – ${s.locator} (Fach: ${s.subjectName}${s.topicTitle ? `, Thema: ${s.topicTitle}` : ""})\n${s.text}`)
    .join("\n\n---\n\n");
}

/** Quellennummer und Zitat des Modells prüfen: Nummer muss existieren, Zitat wird wörtlich gesucht. */
export function resolveSource(sources: Source[], n: number, quote: string): { source: CardSource | null; general: boolean } {
  const s = sources.find((x) => x.n === n);
  if (!s) return { source: null, general: true };
  const { text, kind: _k, ...ref } = s;
  return { source: { ...ref, quote: quote.trim(), verified: quoteFound(quote, text) }, general: false };
}

const SOURCE_RULE = `Gib bei jedem Eintrag in "source" die Nummer der Quelle an, aus der er stammt, und in "quote" einen kurzen wörtlichen Ausschnitt (eine Zeile) aus genau dieser Quelle. Stammt ein Eintrag nicht aus den Unterlagen, setze "source" auf 0 und "quote" auf "".`;

export type GenResult<T> = { items: T[]; model: string; usage: Usage; costUsd: number };

function structuredParams(tier: Tier) {
  const t = TIERS[tier];
  return {
    model: t.model,
    max_tokens: STRUCTURED_MAX_TOKENS,
    ...(t.fallbacks ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
  };
}

function cost(requested: string, model: string, usage: Usage) {
  return Math.max(costUsd(requested, usage), costUsd(model, usage));
}

// ---------- Gemini (JSON nach Schema) ----------

async function geminiStructured<T>(schema: z.ZodType<T>, system: string, userText: string): Promise<{ parsed: T; model: string; usage: Usage }> {
  const r = await generateGeminiJson({
    system,
    contents: [{ role: "user", parts: [{ text: userText }] }],
    maxTokens: STRUCTURED_MAX_TOKENS,
    json: { schema: z.toJSONSchema(schema) },
  });
  const p = schema.safeParse(r.data);
  if (!p.success) throw Object.assign(new Error("Gemini hat keine auswertbare Antwort geliefert."), { usage: r.usage, model: r.model });
  return { parsed: p.data, model: r.model, usage: r.usage };
}

export async function generateCardsGemini(m: Material, count: number): Promise<GenResult<CardDraft>> {
  const r = await geminiStructured(CardsSchema, CARDS_SYSTEM, `${numberedMaterial(m.sources)}\n\n---\n\nErstelle ${count} Karteikarten zu „${m.label}“ aus diesen Unterlagen.`);
  return { items: cardItems(r.parsed, m, count), model: r.model, usage: r.usage, costUsd: 0 };
}

export async function generateQuizGemini(m: Material, count: number): Promise<GenResult<QuizQuestion>> {
  const r = await geminiStructured(QuizSchema, QUIZ_SYSTEM, `${numberedMaterial(m.sources)}\n\n---\n\nErstelle ${count} Fragen zu „${m.label}“ aus diesen Unterlagen.`);
  return { items: quizItems(r.parsed, m, count), model: r.model, usage: r.usage, costUsd: 0 };
}

const CARDS_SYSTEM = `Du erstellst Karteikarten zur Abiturvorbereitung. ${RULES}
Jede Karte prüft genau eine Sache: Vorderseite eine präzise Frage oder ein Begriff, Rückseite eine knappe, vollständige Antwort (höchstens 3 Sätze). Keine Doppelungen. Wichtigstes zuerst. ${SOURCE_RULE}`;

const QUIZ_SYSTEM = `Du erstellst Abfragen (Multiple Choice) zur Abiturvorbereitung. ${RULES}
Jede Frage hat genau 4 Antwortmöglichkeiten, genau eine ist richtig ("correct" = Index 0–3). Falsche Antworten sind plausibel, aber eindeutig falsch. Mische die Position der richtigen Antwort. Prüfe Verständnis und Zusammenhänge, nicht nur Daten. "explanation" erklärt in 1–2 Sätzen, warum die Lösung stimmt. ${SOURCE_RULE}`;

function cardItems(parsed: z.infer<typeof CardsSchema>, m: Material, count: number): CardDraft[] {
  return parsed.cards
    .filter((c) => c.front.trim() && c.back.trim())
    .slice(0, count)
    .map((c) => ({ front: c.front.trim(), back: c.back.trim(), ...resolveSource(m.sources, c.source, c.quote) }));
}

function quizItems(parsed: z.infer<typeof QuizSchema>, m: Material, count: number): QuizQuestion[] {
  return parsed.questions
    .filter((q) => q.question.trim() && q.options.length === 4 && q.correct >= 0 && q.correct <= 3 && q.options.every((o) => o.trim()))
    .slice(0, count)
    .map((q) => ({ question: q.question.trim(), options: q.options.map((o) => o.trim()), correct: q.correct, explanation: q.explanation.trim(), ...resolveSource(m.sources, q.source, q.quote) }));
}

export async function generateCards(client: Anthropic, tier: Tier, m: Material, count: number): Promise<GenResult<CardDraft>> {
  const p = structuredParams(tier);
  const msg = await client.beta.messages.parse({
    ...p,
    system: CARDS_SYSTEM,
    messages: [{ role: "user", content: `${numberedMaterial(m.sources)}\n\n---\n\nErstelle ${count} Karteikarten zu „${m.label}“ aus diesen Unterlagen.` }],
    output_config: { effort: TIERS[tier].effort, format: betaZodOutputFormat(CardsSchema) },
  });
  const usage = usageOf(msg.usage);
  const parsed = msg.parsed_output;
  if (!parsed) throw Object.assign(new Error("Claude hat keine auswertbaren Karteikarten geliefert."), { usage, model: msg.model });
  const items = cardItems(parsed, m, count);
  return { items, model: msg.model, usage, costUsd: cost(p.model, msg.model, usage) };
}

export async function generateQuiz(client: Anthropic, tier: Tier, m: Material, count: number): Promise<GenResult<QuizQuestion>> {
  const p = structuredParams(tier);
  const msg = await client.beta.messages.parse({
    ...p,
    system: QUIZ_SYSTEM,
    messages: [{ role: "user", content: `${numberedMaterial(m.sources)}\n\n---\n\nErstelle ${count} Fragen zu „${m.label}“ aus diesen Unterlagen.` }],
    output_config: { effort: TIERS[tier].effort, format: betaZodOutputFormat(QuizSchema) },
  });
  const usage = usageOf(msg.usage);
  const parsed = msg.parsed_output;
  if (!parsed) throw Object.assign(new Error("Claude hat keine auswertbare Abfrage geliefert."), { usage, model: msg.model });
  const items = quizItems(parsed, m, count);
  return { items, model: msg.model, usage, costUsd: cost(p.model, msg.model, usage) };
}
