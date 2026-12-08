import type { StorageDriver } from "../storage/types";
import type { Client, Row } from "@libsql/client";
import type { SubjectColor, SubjectIcon } from "../catalog";
import type { DocumentKind } from "../documents-catalog";
import type { Extraction } from "../extract";
import { NotFoundError, newId, now, num, str } from "./util";

export type TextStatus = "pending" | "extracted" | "no_text" | "not_supported" | "error";

export type DocumentRecord = {
  id: string;
  subjectId: string;
  topicId: string | null;
  title: string;
  originalName: string;
  mimeType: string;
  kind: DocumentKind;
  sizeBytes: number;
  storageDriver: StorageDriver;
  storageKey: string;
  status: "uploading" | "ready";
  textStatus: TextStatus;
  textNote: string;
  pageCount: number | null;
  charCount: number;
  createdAt: string;
  updatedAt: string;
};

export type DocumentListItem = DocumentRecord & {
  subjectName: string;
  subjectColor: SubjectColor;
  subjectIcon: SubjectIcon;
  topicTitle: string | null;
};

const SELECT_LIST = `SELECT d.*, s.name AS subject_name, s.color AS subject_color, s.icon AS subject_icon, t.title AS topic_title
  FROM documents d JOIN subjects s ON s.id = d.subject_id LEFT JOIN topics t ON t.id = d.topic_id`;

function toDoc(r: Row): DocumentRecord {
  return {
    id: str(r, "id"),
    subjectId: str(r, "subject_id"),
    topicId: r.topic_id == null ? null : str(r, "topic_id"),
    title: str(r, "title"),
    originalName: str(r, "original_name"),
    mimeType: str(r, "mime_type"),
    kind: str(r, "kind") as DocumentKind,
    sizeBytes: num(r, "size_bytes"),
    storageDriver: str(r, "storage_driver") as StorageDriver,
    storageKey: str(r, "storage_key"),
    status: str(r, "status") as "uploading" | "ready",
    textStatus: str(r, "text_status") as TextStatus,
    textNote: str(r, "text_note"),
    pageCount: r.page_count == null ? null : num(r, "page_count"),
    charCount: num(r, "char_count"),
    createdAt: str(r, "created_at"),
    updatedAt: str(r, "updated_at"),
  };
}

function toListItem(r: Row): DocumentListItem {
  return {
    ...toDoc(r),
    subjectName: str(r, "subject_name"),
    subjectColor: str(r, "subject_color") as SubjectColor,
    subjectIcon: str(r, "subject_icon") as SubjectIcon,
    topicTitle: r.topic_title == null ? null : str(r, "topic_title"),
  };
}

/** Sicherer Speicherschlüssel: documents/<id>/<bereinigter Name>. */
export function storageKeyFor(id: string, originalName: string): string {
  const clean = originalName.normalize("NFKD").replace(/[^\w.\-]+/g, "_").replace(/^[._]+/, "").slice(-100) || "datei";
  return `documents/${id}/${clean}`;
}

async function assertTopicBelongs(db: Client, subjectId: string, topicId: string | null) {
  if (!topicId) return;
  const r = await db.execute({ sql: "SELECT 1 FROM topics WHERE id = ? AND subject_id = ?", args: [topicId, subjectId] });
  if (!r.rows.length) throw new NotFoundError("Das Thema gehört nicht zu diesem Fach.");
}

export async function createPendingDocument(
  db: Client,
  input: { subjectId: string; topicId: string | null; title: string; originalName: string; mimeType: string; kind: DocumentKind; sizeBytes: number; storageDriver: StorageDriver },
): Promise<DocumentRecord> {
  const subj = await db.execute({ sql: "SELECT 1 FROM subjects WHERE id = ?", args: [input.subjectId] });
  if (!subj.rows.length) throw new NotFoundError("Fach nicht gefunden.");
  await assertTopicBelongs(db, input.subjectId, input.topicId);
  const id = newId();
  const ts = now();
  await db.execute({
    sql: `INSERT INTO documents (id, subject_id, topic_id, title, original_name, mime_type, kind, size_bytes, storage_driver, storage_key, status, text_status, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'uploading', 'pending', ?, ?)`,
    args: [id, input.subjectId, input.topicId, input.title, input.originalName, input.mimeType, input.kind, input.sizeBytes, input.storageDriver, storageKeyFor(id, input.originalName), ts, ts],
  });
  return (await getDocument(db, id))!;
}

/** Text speichern und Dokument freischalten (eine Transaktion). */
export async function completeDocument(db: Client, id: string, ex: Extraction): Promise<void> {
  const chars = ex.pages.reduce((n, p) => n + p.text.length, 0);
  await db.batch(
    [
      { sql: "DELETE FROM document_pages WHERE document_id = ?", args: [id] },
      { sql: "DELETE FROM page_index WHERE document_id = ?", args: [id] },
      ...ex.pages.flatMap((p) => [
        { sql: "INSERT INTO document_pages (document_id, page_number, text) VALUES (?, ?, ?)", args: [id, p.page, p.text] },
        { sql: "INSERT INTO page_index (document_id, page_number, text) VALUES (?, ?, ?)", args: [id, p.page, p.text] },
      ]),
      {
        sql: "UPDATE documents SET status = 'ready', text_status = ?, text_note = ?, page_count = ?, char_count = ?, updated_at = ? WHERE id = ?",
        args: [ex.status, ex.note, ex.pageCount, chars, now(), id],
      },
    ],
    "write",
  );
}

export async function getDocument(db: Client, id: string): Promise<DocumentRecord | null> {
  const r = await db.execute({ sql: "SELECT * FROM documents WHERE id = ?", args: [id] });
  return r.rows[0] ? toDoc(r.rows[0]) : null;
}

export async function getDocumentItem(db: Client, id: string): Promise<DocumentListItem | null> {
  const r = await db.execute({ sql: `${SELECT_LIST} WHERE d.id = ?`, args: [id] });
  return r.rows[0] ? toListItem(r.rows[0]) : null;
}

export async function listDocumentsForSubject(db: Client, subjectId: string): Promise<DocumentListItem[]> {
  const r = await db.execute({
    sql: `${SELECT_LIST} WHERE d.subject_id = ? AND d.status = 'ready' ORDER BY d.created_at DESC`,
    args: [subjectId],
  });
  return r.rows.map(toListItem);
}

export type DocumentSearchHit = DocumentListItem & { snippet: string | null; matchPage: number | null };

/** Suche in Titel, Dateiname und erkanntem Text (ohne archivierte Fächer, außer gezielt gefiltert). */
export async function searchDocuments(
  db: Client,
  opts: { query?: string; subjectId?: string; limit?: number } = {},
): Promise<DocumentSearchHit[]> {
  const q = opts.query?.trim() ?? "";
  const where = ["d.status = 'ready'"];
  const args: (string | number)[] = [];
  if (opts.subjectId) {
    where.push("d.subject_id = ?");
    args.push(opts.subjectId);
  } else {
    where.push("s.archived = 0");
  }
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    where.push(`(d.title LIKE ? ESCAPE '\\' OR d.original_name LIKE ? ESCAPE '\\'
      OR EXISTS (SELECT 1 FROM document_pages p WHERE p.document_id = d.id AND p.text LIKE ? ESCAPE '\\'))`);
    args.push(like, like, like);
  }
  args.push(opts.limit ?? 100);
  const r = await db.execute({ sql: `${SELECT_LIST} WHERE ${where.join(" AND ")} ORDER BY d.created_at DESC LIMIT ?`, args });
  const items = r.rows.map(toListItem);
  if (!q) return items.map((d) => ({ ...d, snippet: null, matchPage: null }));

  // Textausschnitt um den ersten Treffer.
  const out: DocumentSearchHit[] = [];
  for (const d of items) {
    const p = await db.execute({
      sql: "SELECT page_number, text FROM document_pages WHERE document_id = ? AND instr(lower(text), lower(?)) > 0 ORDER BY page_number LIMIT 1",
      args: [d.id, q],
    });
    const row = p.rows[0];
    if (!row) {
      out.push({ ...d, snippet: null, matchPage: null });
      continue;
    }
    const text = str(row, "text");
    const i = text.toLowerCase().indexOf(q.toLowerCase());
    const start = Math.max(0, i - 80);
    const end = Math.min(text.length, i + q.length + 120);
    const snippet = `${start > 0 ? "… " : ""}${text.slice(start, end).replace(/\s+/g, " ")}${end < text.length ? " …" : ""}`;
    out.push({ ...d, snippet, matchPage: num(row, "page_number") });
  }
  return out;
}

export async function recentDocuments(db: Client, limit = 5): Promise<DocumentListItem[]> {
  const r = await db.execute({
    sql: `${SELECT_LIST} WHERE d.status = 'ready' AND s.archived = 0 ORDER BY d.created_at DESC LIMIT ?`,
    args: [limit],
  });
  return r.rows.map(toListItem);
}

export async function getPages(db: Client, documentId: string): Promise<{ page: number; text: string }[]> {
  const r = await db.execute({ sql: "SELECT page_number, text FROM document_pages WHERE document_id = ? ORDER BY page_number", args: [documentId] });
  return r.rows.map((row) => ({ page: num(row, "page_number"), text: str(row, "text") }));
}

/** Titel, Fach und Thema ändern. Thema muss zum (neuen) Fach gehören. */
export async function updateDocumentMeta(db: Client, id: string, input: { title: string; subjectId: string; topicId: string | null }) {
  if (!(await getDocument(db, id))) throw new NotFoundError("Dokument nicht gefunden.");
  const subj = await db.execute({ sql: "SELECT 1 FROM subjects WHERE id = ?", args: [input.subjectId] });
  if (!subj.rows.length) throw new NotFoundError("Fach nicht gefunden.");
  await assertTopicBelongs(db, input.subjectId, input.topicId);
  await db.execute({
    sql: "UPDATE documents SET title = ?, subject_id = ?, topic_id = ?, updated_at = ? WHERE id = ?",
    args: [input.title, input.subjectId, input.topicId, now(), id],
  });
}

/** Löscht Datensätze; gibt die Speicherorte zurück, damit die Dateien entfernt werden können. */
export async function deleteDocumentRows(db: Client, ids: string[]): Promise<{ driver: StorageDriver; key: string }[]> {
  if (!ids.length) return [];
  const marks = ids.map(() => "?").join(",");
  const r = await db.execute({ sql: `SELECT storage_driver, storage_key FROM documents WHERE id IN (${marks})`, args: ids });
  await db.batch(
    [
      { sql: `DELETE FROM document_pages WHERE document_id IN (${marks})`, args: ids },
      { sql: `DELETE FROM page_index WHERE document_id IN (${marks})`, args: ids },
      { sql: `UPDATE summaries SET document_id = NULL WHERE document_id IN (${marks})`, args: ids },
      { sql: `UPDATE quizzes SET document_id = NULL WHERE document_id IN (${marks})`, args: ids },
      { sql: `DELETE FROM documents WHERE id IN (${marks})`, args: ids },
    ],
    "write",
  );
  return r.rows.map((row) => ({ driver: str(row, "storage_driver") as StorageDriver, key: str(row, "storage_key") }));
}

export async function documentIdsForSubject(db: Client, subjectId: string): Promise<string[]> {
  const r = await db.execute({ sql: "SELECT id FROM documents WHERE subject_id = ?", args: [subjectId] });
  return r.rows.map((row) => str(row, "id"));
}

/** Abgebrochene Uploads (älter als maxAgeMs) finden. */
export async function staleUploadIds(db: Client, maxAgeMs = 24 * 60 * 60 * 1000): Promise<string[]> {
  const cutoff = new Date(Date.now() - maxAgeMs).toISOString();
  const r = await db.execute({ sql: "SELECT id FROM documents WHERE status = 'uploading' AND created_at < ?", args: [cutoff] });
  return r.rows.map((row) => str(row, "id"));
}

export async function documentStats(db: Client): Promise<{ count: number; bytes: number; withText: number }> {
  const r = await db.execute(
    "SELECT COUNT(*) AS n, COALESCE(SUM(size_bytes), 0) AS b, SUM(CASE WHEN text_status = 'extracted' THEN 1 ELSE 0 END) AS t FROM documents WHERE status = 'ready'",
  );
  const row = r.rows[0]!;
  return { count: num(row, "n"), bytes: num(row, "b"), withText: num(row, "t") };
}

export async function documentCountsByTopic(db: Client, subjectId: string): Promise<Map<string, number>> {
  const r = await db.execute({
    sql: "SELECT topic_id, COUNT(*) AS n FROM documents WHERE subject_id = ? AND status = 'ready' AND topic_id IS NOT NULL GROUP BY topic_id",
    args: [subjectId],
  });
  return new Map(r.rows.map((row) => [str(row, "topic_id"), num(row, "n")]));
}
