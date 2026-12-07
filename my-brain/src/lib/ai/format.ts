/**
 * Gespeichertes Antwortformat und eine kleine Markdown-Auswertung.
 * Ohne Server-Abhängigkeiten: wird auch im Browser beim Mitlesen der Antwort benutzt.
 */
import type { Tier } from "./models";

export type Cite = { n: number; quote: string };
export type AnswerBlock = { text: string; cites: Cite[] };
export type SourceRef = {
  n: number;
  documentId: string;
  documentTitle: string;
  locator: string;
  page: number;
  subjectName: string;
  topicTitle: string;
  excerpt: boolean;
};
export type StopReason = "end" | "max_tokens" | "refusal" | "error";
export type StoredAnswer = { blocks: AnswerBlock[]; sources: SourceRef[]; stop: StopReason; routeOk: boolean };

/** Ereignisse, die /api/fragen als NDJSON (eine JSON-Zeile je Ereignis) sendet. */
export type StreamEvent =
  | { type: "meta"; conversationId: string; tier: Tier; model: string; routed: boolean; routeOk: boolean; sources: SourceRef[] }
  | { type: "text"; block: number; text: string }
  | { type: "cite"; block: number; cite: Cite }
  | { type: "reset"; model: string }
  | { type: "done"; messageId: string; model: string; costUsd: number; stop: StopReason }
  | { type: "error"; message: string };

export const GENERAL_MARK = "[Allgemeinwissen]";

// --- Darstellung --------------------------------------------------------------

export type Inline = { t: "text"; v: string } | { t: "bold"; v: string } | { t: "cite"; n: number };
export type Node =
  | { t: "p"; general: boolean; inl: Inline[] }
  | { t: "h"; general: boolean; inl: Inline[] }
  | { t: "ul" | "ol"; items: { general: boolean; inl: Inline[] }[] };

const M0 = "";
const M1 = "";

/** Blöcke zu einem Text zusammensetzen; Belege als Marker direkt hinter den belegten Text (vor Zeilenumbrüchen). */
export function joinBlocks(blocks: AnswerBlock[]): string {
  let out = "";
  for (const b of blocks) {
    if (b.cites.length === 0) { out += b.text; continue; }
    const m = b.text.match(/^([\s\S]*?)(\s*)$/)!;
    const marks = [...new Set(b.cites.map((c) => c.n))].map((n) => `${M0}${n}${M1}`).join("");
    out += m[1] + marks + m[2];
  }
  return out;
}

function inline(s: string): Inline[] {
  const out: Inline[] = [];
  const re = new RegExp(`\\*\\*(.+?)\\*\\*|${M0}(\\d+)${M1}`, "g");
  let last = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) {
    if (m.index > last) out.push({ t: "text", v: s.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ t: "bold", v: m[1] });
    else out.push({ t: "cite", n: Number(m[2]) });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ t: "text", v: s.slice(last) });
  return out;
}

/** "[Allgemeinwissen]" am Anfang erkennen (auch fett oder mit Doppelpunkt) und entfernen. */
function general(s: string): { general: boolean; rest: string } {
  const m = s.match(/^\s*(?:\*\*)?\[Allgemeinwissen\](?:\*\*)?:?\s*/i);
  return m ? { general: true, rest: s.slice(m[0].length) } : { general: false, rest: s };
}

export function parseAnswer(text: string): Node[] {
  const nodes: Node[] = [];
  let para: string[] = [];
  let list: Extract<Node, { t: "ul" | "ol" }> | null = null;
  const flushPara = () => {
    if (para.length) {
      const g = general(para.join(" "));
      if (g.rest.trim() || g.general) nodes.push({ t: "p", general: g.general, inl: inline(g.rest.trim()) });
    }
    para = [];
  };
  const flushList = () => { if (list) nodes.push(list); list = null; };
  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
    const num = line.match(/^\s*\d+[.)]\s+(.*)$/);
    const head = line.match(/^\s*#{1,4}\s+(.*)$/);
    if (!line.trim()) { flushPara(); flushList(); continue; }
    if (head) {
      flushPara(); flushList();
      const g = general(head[1]);
      nodes.push({ t: "h", general: g.general, inl: inline(g.rest.replace(/\*\*/g, "")) });
      continue;
    }
    if (bullet || num) {
      flushPara();
      const kind = bullet ? "ul" : "ol";
      if (list && list.t !== kind) flushList();
      list ??= { t: kind, items: [] };
      const g = general((bullet ?? num)![1]);
      list.items.push({ general: g.general, inl: inline(g.rest) });
      continue;
    }
    if (list && /^\s{2,}\S/.test(raw)) {
      // eingerückte Fortsetzung eines Listenpunkts
      const item = list.items[list.items.length - 1];
      item.inl.push({ t: "text", v: " " }, ...inline(line.trim()));
      continue;
    }
    flushList();
    para.push(line.trim());
  }
  flushPara(); flushList();
  return nodes;
}

/** Klartext ohne Marker – für den Gesprächsverlauf, der an Claude zurückgeht. */
export function plainText(blocks: AnswerBlock[]): string {
  return blocks.map((b) => b.text).join("");
}

/** Wie viel der Antwort stammt aus Allgemeinwissen? Für die Kennzeichnung oben an der Antwort. */
export function answerOrigin(nodes: Node[]): { general: number; total: number } {
  let general = 0, total = 0;
  for (const n of nodes) {
    if (n.t === "ul" || n.t === "ol") for (const i of n.items) { total++; if (i.general) general++; }
    else if (n.t === "p") { total++; if (n.general) general++; }
  }
  return { general, total };
}
