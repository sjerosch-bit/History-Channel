import "server-only";
import { emptyUsage, type Usage } from "./models";
import type { AnswerBlock, Cite, StopReason, StreamEvent } from "./format";
import type { AnswerResult, HistoryTurn } from "./answer";
import type { Source } from "./retrieval";

/**
 * Google Gemini (kostenloses Kontingent aus Google AI Studio) über die REST-API – ohne zusätzliches Paket.
 * Der Schlüssel (GEMINI_API_KEY) bleibt auf dem Server. Modell über GEMINI_MODEL änderbar;
 * Standard ist der Alias auf das jeweils aktuelle Flash-Modell.
 */
export const GEMINI_DEFAULT_MODEL = "gemini-flash-latest";
export const GEMINI_MAX_TOKENS = 16000;

export function geminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || GEMINI_DEFAULT_MODEL;
}

function baseUrl(): string {
  return (process.env.GEMINI_BASE_URL?.trim() || "https://generativelanguage.googleapis.com").replace(/\/$/, "");
}

function apiKey(): string {
  const k = process.env.GEMINI_API_KEY?.trim();
  if (!k) throw new Error("GEMINI_API_KEY ist nicht gesetzt.");
  return k;
}

export class GeminiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

type Content = { role: "user" | "model"; parts: { text: string }[] };

export type GeminiRequest = {
  system: string;
  contents: Content[];
  maxTokens: number;
  json?: { schema: object };
};

function body(req: GeminiRequest) {
  return {
    systemInstruction: { parts: [{ text: req.system }] },
    contents: req.contents,
    generationConfig: {
      maxOutputTokens: req.maxTokens,
      ...(req.json ? { responseMimeType: "application/json", responseJsonSchema: req.json.schema } : {}),
    },
  };
}

async function call(path: string, req: GeminiRequest, signal?: AbortSignal): Promise<Response> {
  const res = await fetch(`${baseUrl()}/v1beta/models/${encodeURIComponent(geminiModel())}:${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": apiKey() },
    body: JSON.stringify(body(req)),
    signal,
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("Gemini-Fehler", res.status, detail.slice(0, 500));
    throw new GeminiError(`Gemini antwortet mit ${res.status}`, res.status);
  }
  return res;
}

type Chunk = {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
  promptFeedback?: { blockReason?: string };
};

function usageOf(c: Chunk, u: Usage): Usage {
  const m = c.usageMetadata;
  if (!m) return u;
  return { input: m.promptTokenCount ?? u.input, output: (m.candidatesTokenCount ?? 0) + (m.thoughtsTokenCount ?? 0) || u.output, cacheRead: 0, cacheWrite: 0 };
}

function stopOf(reason: string | undefined, blocked: boolean): StopReason | null {
  if (blocked) return "refusal";
  if (!reason) return null;
  if (reason === "MAX_TOKENS") return "max_tokens";
  if (reason === "STOP") return "end";
  return "refusal"; // SAFETY, RECITATION, PROHIBITED_CONTENT …
}

function textOf(c: Chunk): string {
  return (c.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? "").join("");
}

// ---------- Belege: Gemini schreibt [n] hinter Aussagen, daraus werden Blöcke mit Belegen ----------

/**
 * Zerlegt den Textstrom in Blöcke wie bei Claude: Text bis zu einem Beleg "[n]" gehört zu Quelle n.
 * Unvollständige Marker am Ende eines Stücks werden zurückgehalten, bis das nächste Stück kommt.
 */
export class CitationParser {
  readonly blocks: AnswerBlock[] = [];
  private pending = "";
  private lastWasCite = false;
  /** Leerzeichen am Ende: wird verworfen, falls direkt ein Beleg folgt. */
  private space = "";
  constructor(private readonly maxSource: number, private readonly emit: (e: StreamEvent) => void) {}

  push(chunk: string) {
    this.pending += chunk;
    const open = this.pending.lastIndexOf("[");
    let ready = this.pending;
    let hold = "";
    if (open >= 0 && !this.pending.slice(open).includes("]") && this.pending.length - open <= 12) {
      ready = this.pending.slice(0, open);
      hold = this.pending.slice(open);
    }
    this.pending = hold;
    this.consume(ready);
  }

  finish() {
    const rest = this.pending;
    this.pending = "";
    this.consume(rest);
    this.flushSpace();
  }

  private flushSpace() {
    const sp = this.space;
    this.space = "";
    this.write(sp);
  }

  private consume(s: string) {
    const re = /\[(?:Quelle\s*)?(\d{1,3})\]/g;
    let last = 0;
    for (let m = re.exec(s); m; m = re.exec(s)) {
      this.text(s.slice(last, m.index));
      const n = Number(m[1]);
      if (n >= 1 && n <= this.maxSource) this.cite({ n, quote: "" });
      else this.space = ""; // ungültige Nummer: Marker samt Leerzeichen davor weglassen
      last = m.index + m[0].length;
    }
    this.text(s.slice(last));
  }

  private text(t: string) {
    if (!t) return;
    const m = /[ \t]+$/.exec(t);
    const body = m ? t.slice(0, m.index) : t;
    if (body) {
      this.flushSpace();
      this.write(body);
    }
    this.space += m ? m[0] : "";
  }

  private write(t: string) {
    if (!t) return;
    if (this.blocks.length === 0 || this.lastWasCite) {
      this.blocks.push({ text: "", cites: [] });
      this.lastWasCite = false;
    }
    const bi = this.blocks.length - 1;
    this.blocks[bi].text += t;
    this.emit({ type: "text", block: bi, text: t });
  }

  private cite(c: Cite) {
    this.space = "";
    if (this.blocks.length === 0) this.blocks.push({ text: "", cites: [] });
    const bi = this.blocks.length - 1;
    if (this.blocks[bi].cites.some((x) => x.n === c.n)) { this.lastWasCite = true; return; }
    this.blocks[bi].cites.push(c);
    this.lastWasCite = true;
    this.emit({ type: "cite", block: bi, cite: c });
  }
}

/** Unterlagen als nummerierte Quellen im Text (Gemini hat keine Dokument-Belege wie Claude). */
export function sourcesText(sources: Source[]): string {
  return sources
    .map((s) => `[Quelle ${s.n}] ${s.documentTitle} – ${s.locator}${s.excerpt ? " (Ausschnitt)" : ""} · Fach: ${s.subjectName}${s.topicTitle ? ` · Thema: ${s.topicTitle}` : ""}\n${s.text}`)
    .join("\n\n---\n\n");
}

export const CITE_RULE = `Belege: Die Unterlagen sind als [Quelle 1], [Quelle 2] … nummeriert. Setze direkt hinter jeden Satz oder Listenpunkt, der aus den Unterlagen stammt, die Nummer der Quelle in eckigen Klammern, z. B. [2] oder [1][3]. Verwende nur Nummern, die es gibt. Hinter "[Allgemeinwissen]"-Absätze kommt keine Nummer. Schreibe sonst keine Quellenangaben.`;

/** Gemeinsamer Aufbau für Antworten und Lernzettel. */
export function buildGeminiTextRequest(system: string, sources: Source[], history: HistoryTurn[], userText: string): GeminiRequest {
  const docs = sources.length ? `Auszüge aus meinen Unterlagen:\n\n${sourcesText(sources)}\n\n---\n\n` : "";
  return {
    system: `${system}\n\n${CITE_RULE}`,
    contents: [
      ...history.map((h) => ({ role: h.role === "user" ? ("user" as const) : ("model" as const), parts: [{ text: h.text }] })),
      { role: "user", parts: [{ text: `${docs}${userText}` }] },
    ],
    maxTokens: GEMINI_MAX_TOKENS,
  };
}

/** Streamt eine Antwort (Server-Sent Events) und wandelt [n]-Belege in Blöcke um. Kosten im kostenlosen Kontingent: 0. */
export async function streamGemini(req: GeminiRequest, sourceCount: number, emit: (e: StreamEvent) => void): Promise<AnswerResult> {
  const model = geminiModel();
  const parser = new CitationParser(sourceCount, emit);
  let usage = emptyUsage();
  let stop: StopReason = "end";
  try {
    const res = await call("streamGenerateContent?alt=sse", req);
    const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
    let buf = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += value;
      let nl: number;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (!data || data === "[DONE]") continue;
        const c = JSON.parse(data) as Chunk;
        usage = usageOf(c, usage);
        const t = textOf(c);
        if (t) parser.push(t);
        const s = stopOf(c.candidates?.[0]?.finishReason, Boolean(c.promptFeedback?.blockReason));
        if (s) stop = s;
      }
    }
    parser.finish();
  } catch (err) {
    parser.finish();
    throw Object.assign(err instanceof Error ? err : new Error(String(err)), { partial: { blocks: parser.blocks, model, usage, costUsd: 0, stop: "error" } satisfies AnswerResult });
  }
  return { blocks: parser.blocks, model, usage, costUsd: 0, stop };
}

/** Strukturierte Ausgabe (JSON nach Schema), z. B. für Karteikarten und Abfragen. */
export async function generateGeminiJson(req: GeminiRequest): Promise<{ data: unknown; model: string; usage: Usage }> {
  const model = geminiModel();
  const res = await call("generateContent", req);
  const c = (await res.json()) as Chunk;
  const usage = usageOf(c, emptyUsage());
  const text = textOf(c);
  try {
    return { data: JSON.parse(text), model, usage };
  } catch {
    throw Object.assign(new Error("Gemini hat keine auswertbare Antwort geliefert."), { usage, model });
  }
}

export function geminiErrorMessage(err: unknown): string {
  const status = (err as { status?: number }).status;
  if (status === 400 || status === 401 || status === 403) return "Der Gemini-Schlüssel wurde abgelehnt. Bitte GEMINI_API_KEY prüfen.";
  if (status === 404) return "Das Gemini-Modell wurde nicht gefunden. Bitte GEMINI_MODEL prüfen (oder leer lassen).";
  if (status === 429) return "Das kostenlose Gemini-Kontingent ist gerade ausgeschöpft. Bitte etwas warten (Tageslimit wird um 9 Uhr deutscher Zeit zurückgesetzt).";
  if (status === 500 || status === 503) return "Gemini ist gerade überlastet. Bitte gleich noch einmal versuchen.";
  return "Die Antwort konnte nicht vollständig erzeugt werden. Bitte erneut versuchen.";
}
