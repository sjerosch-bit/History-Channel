import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import { ANSWER_MAX_TOKENS, TIERS, costUsd, emptyUsage, type Tier, type Usage } from "./models";
import type { AnswerBlock, StopReason, StreamEvent } from "./format";
import type { Source } from "./retrieval";

export const ANSWER_SYSTEM = `Du bist MY BRAIN, der persönliche Lernbegleiter einer Schülerin bzw. eines Schülers in der gymnasialen Oberstufe (Abitur, Deutschland). Antworte immer auf Deutsch.

Regeln:
1. Die beigefügten Dokumente sind Auszüge aus den eigenen Unterlagen (Skripte, Arbeitsblätter, Folien). Sie haben immer Vorrang. Stütze deine Antwort so weit wie möglich darauf und belege jede Aussage daraus mit einem Zitat aus dem passenden Dokument.
2. Reichen die Unterlagen nicht aus oder fehlt etwas, darfst du Allgemeinwissen ergänzen. Jeder Absatz und jeder Listenpunkt, der ganz oder teilweise auf Allgemeinwissen beruht, beginnt mit "[Allgemeinwissen]". Mische in einem Absatz nicht Unterlagen und Allgemeinwissen.
3. Widersprechen sich Unterlagen und Allgemeinwissen, folge den Unterlagen und weise in einem eigenen "[Allgemeinwissen]"-Absatz auf die abweichende Darstellung hin.
4. Erfinde niemals Quellen, Seitenzahlen oder Zitate. Schreibe keine Quellenangaben in den Text – die Belege werden automatisch angezeigt.
5. Gibt es keine passenden Unterlagen, sage das in einem Satz und antworte dann vollständig mit "[Allgemeinwissen]"-Absätzen.
6. Form: kurze Absätze; Listen mit "- " oder "1. "; Zwischenüberschriften mit "## " nur bei langen Antworten; **fett** sparsam. Keine Tabellen, kein HTML. Der Umfang passt zur Frage: kurze Fragen kurz beantworten.`;

export type HistoryTurn = { role: "user" | "assistant"; text: string };

const HISTORY_TURNS = 6;
const HISTORY_CHARS = 4000;

/** Nur vollständige Frage-Antwort-Paare (Frage ohne Antwort nach Fehler fällt weg), gekürzt, als Klartext. */
export function cleanHistory(messages: { role: "user" | "assistant"; content: string }[]): HistoryTurn[] {
  const pairs: HistoryTurn[] = [];
  for (let i = 0; i < messages.length - 1; i++) {
    const q = messages[i], a = messages[i + 1];
    if (q.role === "user" && a.role === "assistant" && q.content.trim() && a.content.trim()) {
      pairs.push({ role: "user", text: q.content }, { role: "assistant", text: a.content });
      i++;
    }
  }
  return pairs.slice(-HISTORY_TURNS).map((h) => ({
    role: h.role,
    text: h.text.length > HISTORY_CHARS ? `${h.text.slice(0, HISTORY_CHARS)} […]` : h.text,
  }));
}


export type AnswerResult = { blocks: AnswerBlock[]; model: string; usage: Usage; costUsd: number; stop: StopReason };

/** Unterlagen als Dokumente mit aktivierten Belegen (document_index 0 = Quelle 1). */
export function documentBlocks(sources: Source[]) {
  return sources.map((s) => ({
    type: "document" as const,
    source: { type: "text" as const, media_type: "text/plain" as const, data: s.text },
    title: `${s.documentTitle} – ${s.locator}${s.excerpt ? " (Ausschnitt)" : ""}`,
    context: `Fach: ${s.subjectName}${s.topicTitle ? ` · Thema: ${s.topicTitle}` : ""}`,
    citations: { enabled: true },
  }));
}

/** Baut die Anfrage. Dokumente stehen nur in der letzten Nutzernachricht (document_index 0 = Quelle 1). */
export function buildAnswerRequest(tier: Tier, question: string, history: HistoryTurn[], sources: Source[], scope: string) {
  const t = TIERS[tier];
  const docs = documentBlocks(sources);
  const note = sources.length
    ? `Suchbereich: ${scope}. Oben stehen ${sources.length} passende Stellen aus meinen Unterlagen.`
    : `Suchbereich: ${scope}. In meinen Unterlagen wurde zu dieser Frage nichts Passendes gefunden.`;
  const messages = [
    ...history.map((h) => ({ role: h.role, content: h.text })),
    { role: "user" as const, content: [...docs, { type: "text" as const, text: `${note}\n\nFrage: ${question}` }] },
  ];
  return {
    model: t.model,
    max_tokens: ANSWER_MAX_TOKENS,
    system: ANSWER_SYSTEM,
    messages,
    output_config: { effort: t.effort },
    // Serverseitiges Ausweichen: lehnt das Modell ab, beantwortet ein anderes Modell die Frage.
    ...(t.fallbacks ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
  };
}

/** Streamt die Antwort und meldet Text und Belege über `emit`. Zählt die Tokens auch bei Abbruch. */
export async function streamAnswer(
  client: Anthropic,
  req: ReturnType<typeof buildAnswerRequest>,
  emit: (e: StreamEvent) => void,
): Promise<AnswerResult> {
  const requested = req.model;
  let model = requested;
  const usage = emptyUsage();
  let blocks: AnswerBlock[] = [];
  const indexToBlock = new Map<number, number>();
  let stop: StopReason = "end";
  try {
    const stream = client.beta.messages.stream(req);
    for await (const ev of stream) {
      switch (ev.type) {
        case "message_start":
          model = ev.message.model || model;
          usage.input = ev.message.usage.input_tokens ?? 0;
          usage.cacheRead = ev.message.usage.cache_read_input_tokens ?? 0;
          usage.cacheWrite = ev.message.usage.cache_creation_input_tokens ?? 0;
          usage.output = ev.message.usage.output_tokens ?? 0;
          break;
        case "content_block_start": {
          const cb = ev.content_block;
          if (cb.type === "fallback") {
            // Ein anderes Modell übernimmt; Text des ablehnenden Modells verwerfen.
            model = cb.to.model;
            blocks = [];
            indexToBlock.clear();
            emit({ type: "reset", model });
          } else if (cb.type === "text") {
            indexToBlock.set(ev.index, blocks.length);
            blocks.push({ text: cb.text ?? "", cites: [] });
          }
          break;
        }
        case "content_block_delta": {
          const bi = indexToBlock.get(ev.index);
          if (bi === undefined) break;
          if (ev.delta.type === "text_delta") {
            blocks[bi].text += ev.delta.text;
            emit({ type: "text", block: bi, text: ev.delta.text });
          } else if (ev.delta.type === "citations_delta") {
            const c = ev.delta.citation;
            if (c.type === "char_location") {
              const cite = { n: c.document_index + 1, quote: c.cited_text };
              blocks[bi].cites.push(cite);
              emit({ type: "cite", block: bi, cite });
            }
          }
          break;
        }
        case "message_delta":
          if (ev.usage.output_tokens != null) usage.output = ev.usage.output_tokens;
          if (ev.usage.input_tokens != null) usage.input = ev.usage.input_tokens;
          if (ev.delta.stop_reason === "refusal") stop = "refusal";
          else if (ev.delta.stop_reason === "max_tokens") stop = "max_tokens";
          break;
      }
    }
  } catch (err) {
    stop = "error";
    const cost = Math.max(costUsd(requested, usage), costUsd(model, usage));
    throw Object.assign(err instanceof Error ? err : new Error(String(err)), { partial: { blocks, model, usage, costUsd: cost, stop } satisfies AnswerResult });
  }
  // Bei einem Modellwechsel zählt der höhere Preis – lieber zu viel als zu wenig anrechnen.
  const cost = Math.max(costUsd(requested, usage), costUsd(model, usage));
  return { blocks, model, usage, costUsd: cost, stop };
}
