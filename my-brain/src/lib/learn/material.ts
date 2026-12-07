import type { Client } from "@libsql/client";
import type { DocumentKind } from "../documents-catalog";
import { locatorFor, type Source } from "../ai/retrieval";
import { num, str } from "../repositories/util";

export const MATERIAL_LIMIT_CHARS = 80_000;

export type Scope = { subjectId: string; topicId?: string | null; documentId?: string | null };

export type Material = { sources: Source[]; label: string; totalPages: number; usedPages: number; truncated: boolean };

/**
 * Alle Seiten eines Dokuments oder aller Dokumente eines Themas (bzw. Fachs), in Reihenfolge.
 * Über dem Zeichenlimit werden die hinteren Seiten weggelassen – das wird angezeigt.
 */
export async function collectMaterial(db: Client, scope: Scope): Promise<Material> {
  const where = scope.documentId ? "d.id = ? AND d.subject_id = ?" : scope.topicId ? "d.topic_id = ? AND d.subject_id = ?" : "d.subject_id = ?";
  const args = scope.documentId ? [scope.documentId, scope.subjectId] : scope.topicId ? [scope.topicId, scope.subjectId] : [scope.subjectId];
  const r = await db.execute({
    sql: `SELECT dp.document_id, dp.page_number, dp.text, d.title, d.kind, s.name AS subject_name, COALESCE(t.title, '') AS topic_title
          FROM document_pages dp
          JOIN documents d ON d.id = dp.document_id AND d.status = 'ready'
          JOIN subjects s ON s.id = d.subject_id
          LEFT JOIN topics t ON t.id = d.topic_id
          WHERE ${where}
          ORDER BY d.created_at, d.id, dp.page_number`,
    args,
  });
  const sources: Source[] = [];
  let total = 0;
  for (const row of r.rows) {
    const text = str(row, "text");
    if (total + text.length > MATERIAL_LIMIT_CHARS) {
      if (sources.length === 0) {
        // Einzelne, sehr lange Seite: gekürzt verwenden.
        sources.push(toSource(row, text.slice(0, MATERIAL_LIMIT_CHARS), true, 1));
      }
      break;
    }
    total += text.length;
    sources.push(toSource(row, text, false, sources.length + 1));
  }
  let label = "";
  if (scope.documentId) label = r.rows[0] ? str(r.rows[0], "title") : "";
  else if (scope.topicId) label = r.rows[0] ? str(r.rows[0], "topic_title") : "";
  else label = r.rows[0] ? str(r.rows[0], "subject_name") : "";
  return { sources, label, totalPages: r.rows.length, usedPages: sources.length, truncated: sources.length < r.rows.length || sources.some((s) => s.excerpt) };
}

function toSource(row: Record<string, unknown>, text: string, excerpt: boolean, n: number): Source {
  const r = row as never;
  const kind = str(r, "kind") as DocumentKind;
  const page = num(r, "page_number");
  return {
    n,
    documentId: str(r, "document_id"),
    documentTitle: str(r, "title"),
    kind,
    page,
    locator: locatorFor(kind, page),
    subjectName: str(r, "subject_name"),
    topicTitle: str(r, "topic_title"),
    text,
    excerpt,
  };
}

/** Zitat wörtlich (bis auf Leerzeichen und Groß-/Kleinschreibung) in der Quelle? */
export function quoteFound(quote: string, sourceText: string): boolean {
  const norm = (s: string) => s.toLowerCase().replace(/[„“"«»‚‘’']/g, "").replace(/\s+/g, " ").trim();
  const q = norm(quote);
  return q.length >= 8 && norm(sourceText).includes(q);
}
