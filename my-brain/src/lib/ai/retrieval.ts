import type { Client } from "@libsql/client";
import type { DocumentKind } from "../documents-catalog";
import { num, str } from "../repositories/util";

/** Häufige deutsche Wörter, die für die Suche nichts bringen. */
const STOPWORDS = new Set(
  ("der die das den dem des ein eine einer eines einem einen und oder aber doch sondern nicht kein keine ist sind war waren wird werden wurde wurden " +
    "hat haben hatte hatten sein seine ihr ihre mit von vom zum zur für fuer auf aus bei nach über ueber unter vor wie was wer wo wann warum wieso weshalb welche welcher welches " +
    "ich du er sie es wir man mir mich dir dich uns euch sich auch noch nur schon sehr mal bitte kannst könntest erkläre erklaere erklär gib nenne beschreibe sag sage " +
    "dass daß als wenn weil damit denn dann also so zu im in an am um bis durch gegen ohne seit zwischen etwa eigentlich genau mehr viel viele kurz einfach " +
    "the and of to in is are was what who why how").split(" "),
);

/** Suchbegriffe → FTS5-Abfrage: jedes Wort als Präfix ("weimar"*), mit OR verknüpft. */
export function buildFtsQuery(terms: string[]): string | null {
  const words: string[] = [];
  for (const t of terms) {
    for (const w of t.toLowerCase().split(/[^\p{L}\p{N}]+/u)) {
      if (w.length < 3 || STOPWORDS.has(w) || words.includes(w)) continue;
      words.push(w);
    }
  }
  if (words.length === 0) return null;
  return words.slice(0, 20).map((w) => `"${w}"*`).join(" OR ");
}

/** Einfache Begriffe direkt aus der Frage (Ersatz, falls die automatische Auswahl ausfällt). */
export function naiveTerms(question: string): string[] {
  return question.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3 && !STOPWORDS.has(w.toLowerCase()));
}

export type Source = {
  n: number;
  documentId: string;
  documentTitle: string;
  kind: DocumentKind;
  page: number;
  /** "Seite 3", "Folie 2" oder "Text" */
  locator: string;
  subjectName: string;
  topicTitle: string;
  /** Text, der Claude vorgelegt wird (ganze Seite oder Ausschnitt). */
  text: string;
  excerpt: boolean;
};

export const RETRIEVAL_LIMITS = { pages: 8, totalChars: 60_000, pageChars: 12_000, windowChars: 6_000 };

export function locatorFor(kind: DocumentKind, page: number): string {
  if (kind === "presentation") return `Folie ${page}`;
  if (kind === "pdf") return `Seite ${page}`;
  return "Text";
}

/**
 * Lange Seiten (z. B. ein ganzes Word-Dokument) in Abschnitte teilen und die
 * Abschnitte mit den meisten Treffern behalten.
 */
export function bestWindows(text: string, words: string[], maxChars: number, windowChars: number): { text: string; excerpt: boolean } {
  if (text.length <= maxChars) return { text, excerpt: false };
  const paras = text.split(/\n+/);
  const windows: string[] = [];
  let cur = "";
  for (const p of paras) {
    if (cur && cur.length + p.length + 1 > windowChars) { windows.push(cur); cur = ""; }
    cur = cur ? `${cur}\n${p}` : p;
    while (cur.length > windowChars) { windows.push(cur.slice(0, windowChars)); cur = cur.slice(windowChars); }
  }
  if (cur) windows.push(cur);
  const lower = words.map((w) => w.toLowerCase());
  const scored = windows.map((w, i) => {
    const l = w.toLowerCase();
    return { i, score: lower.reduce((s, word) => s + (l.split(word).length - 1), 0) };
  });
  const keep = Math.max(1, Math.floor(maxChars / windowChars));
  const chosen = scored.sort((a, b) => b.score - a.score || a.i - b.i).slice(0, keep).map((s) => s.i).sort((a, b) => a - b);
  return { text: chosen.map((i) => windows[i]).join("\n[…]\n"), excerpt: true };
}

/** Passende Seiten aus den eigenen Unterlagen, nach Relevanz (BM25). */
export async function findSources(db: Client, terms: string[], subjectId: string | null): Promise<Source[]> {
  const query = buildFtsQuery(terms);
  if (!query) return [];
  const words = query.split(" OR ").map((w) => w.slice(1, -2));
  const res = await db.execute({
    sql: `SELECT p.document_id, p.page_number, dp.text, d.title, d.kind, s.name AS subject_name, COALESCE(t.title, '') AS topic_title
          FROM page_index p
          JOIN documents d ON d.id = p.document_id AND d.status = 'ready'
          JOIN document_pages dp ON dp.document_id = p.document_id AND dp.page_number = p.page_number
          JOIN subjects s ON s.id = d.subject_id
          LEFT JOIN topics t ON t.id = d.topic_id
          WHERE page_index MATCH ? ${subjectId ? "AND d.subject_id = ?" : ""}
          ORDER BY bm25(page_index)
          LIMIT 30`,
    args: subjectId ? [query, subjectId] : [query],
  });
  const out: Source[] = [];
  let total = 0;
  for (const r of res.rows) {
    if (out.length >= RETRIEVAL_LIMITS.pages) break;
    const kind = str(r, "kind") as DocumentKind;
    const page = num(r, "page_number");
    const w = bestWindows(str(r, "text"), words, RETRIEVAL_LIMITS.pageChars, RETRIEVAL_LIMITS.windowChars);
    if (total + w.text.length > RETRIEVAL_LIMITS.totalChars) continue;
    total += w.text.length;
    out.push({
      n: out.length + 1,
      documentId: str(r, "document_id"),
      documentTitle: str(r, "title"),
      kind,
      page,
      locator: locatorFor(kind, page),
      subjectName: str(r, "subject_name"),
      topicTitle: str(r, "topic_title"),
      text: w.text,
      excerpt: w.excerpt,
    });
  }
  return out;
}
