import type { Client, Row } from "@libsql/client";
import type { Level, SubjectColor, SubjectIcon } from "../catalog";
import type { SubjectInput } from "../validation";
import { DuplicateNameError, NotFoundError, newId, now, num, str } from "./util";

export type Subject = {
  id: string;
  name: string;
  shortName: string;
  color: SubjectColor;
  icon: SubjectIcon;
  level: Level;
  teacher: string;
  description: string;
  examNumber: number | null;
  archived: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type SubjectWithStats = Subject & { topicCount: number; doneCount: number; inProgressCount: number; documentCount: number };

function toSubject(r: Row): Subject {
  return {
    id: str(r, "id"),
    name: str(r, "name"),
    shortName: str(r, "short_name"),
    color: str(r, "color") as SubjectColor,
    icon: str(r, "icon") as SubjectIcon,
    level: str(r, "level") as Level,
    teacher: str(r, "teacher"),
    description: str(r, "description"),
    examNumber: r.exam_number == null ? null : num(r, "exam_number"),
    archived: num(r, "archived") === 1,
    sortOrder: num(r, "sort_order"),
    createdAt: str(r, "created_at"),
    updatedAt: str(r, "updated_at"),
  };
}

/** Kürzel aus dem Namen ableiten, falls keins angegeben ist. */
export function deriveShortName(name: string): string {
  const words = name.split(/[\s/\-]+/).filter(Boolean);
  if (words.length > 1) return words.slice(0, 3).map((w) => w[0]!.toUpperCase()).join("");
  return name.slice(0, 3);
}

async function assertUniqueName(db: Client, name: string, exceptId?: string) {
  const res = await db.execute({
    sql: "SELECT id FROM subjects WHERE name = ? COLLATE NOCASE AND id != ?",
    args: [name, exceptId ?? ""],
  });
  if (res.rows.length > 0) throw new DuplicateNameError(name);
}

export async function listSubjects(db: Client, opts: { archived?: boolean } = {}): Promise<SubjectWithStats[]> {
  const res = await db.execute({
    sql: `SELECT s.*,
            (SELECT COUNT(*) FROM topics t WHERE t.subject_id = s.id) AS topic_count,
            (SELECT COUNT(*) FROM topics t WHERE t.subject_id = s.id AND t.status = 'done') AS done_count,
            (SELECT COUNT(*) FROM topics t WHERE t.subject_id = s.id AND t.status = 'in_progress') AS in_progress_count,
            (SELECT COUNT(*) FROM documents d WHERE d.subject_id = s.id AND d.status = 'ready') AS document_count
          FROM subjects s WHERE s.archived = ? ORDER BY s.sort_order, s.name`,
    args: [opts.archived ? 1 : 0],
  });
  return res.rows.map((r) => ({
    ...toSubject(r),
    topicCount: num(r, "topic_count"),
    doneCount: num(r, "done_count"),
    inProgressCount: num(r, "in_progress_count"),
    documentCount: num(r, "document_count"),
  }));
}

export async function getSubject(db: Client, id: string): Promise<Subject | null> {
  const res = await db.execute({ sql: "SELECT * FROM subjects WHERE id = ?", args: [id] });
  return res.rows[0] ? toSubject(res.rows[0]) : null;
}

async function nextSortOrder(db: Client): Promise<number> {
  const res = await db.execute("SELECT COALESCE(MAX(sort_order), -1) + 1 AS n FROM subjects");
  return num(res.rows[0]!, "n");
}

export async function createSubject(db: Client, input: SubjectInput): Promise<Subject> {
  await assertUniqueName(db, input.name);
  const id = newId();
  const ts = now();
  await db.execute({
    sql: `INSERT INTO subjects (id, name, short_name, color, icon, level, teacher, description, exam_number, archived, sort_order, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
    args: [
      id, input.name, input.shortName || deriveShortName(input.name), input.color, input.icon, input.level,
      input.teacher, input.description, input.examNumber, await nextSortOrder(db), ts, ts,
    ],
  });
  return (await getSubject(db, id))!;
}

export async function updateSubject(db: Client, id: string, input: SubjectInput): Promise<Subject> {
  if (!(await getSubject(db, id))) throw new NotFoundError("Fach nicht gefunden.");
  await assertUniqueName(db, input.name, id);
  await db.execute({
    sql: `UPDATE subjects SET name = ?, short_name = ?, color = ?, icon = ?, level = ?, teacher = ?, description = ?,
          exam_number = ?, updated_at = ? WHERE id = ?`,
    args: [
      input.name, input.shortName || deriveShortName(input.name), input.color, input.icon, input.level,
      input.teacher, input.description, input.examNumber, now(), id,
    ],
  });
  return (await getSubject(db, id))!;
}

export async function setSubjectArchived(db: Client, id: string, archived: boolean): Promise<void> {
  const args: (string | number)[] = [archived ? 1 : 0, now(), id];
  // Wiederhergestellte Fächer ans Ende der aktiven Liste setzen.
  if (!archived) {
    await db.execute({ sql: "UPDATE subjects SET sort_order = ? WHERE id = ?", args: [await nextSortOrder(db), id] });
  }
  await db.execute({ sql: "UPDATE subjects SET archived = ?, updated_at = ? WHERE id = ?", args });
}

/** Löscht das Fach samt Themen und Dokument-Datensätzen (Dateien entfernt die Action). */
export async function deleteSubject(db: Client, id: string): Promise<void> {
  await db.batch(
    [
      { sql: "DELETE FROM page_index WHERE document_id IN (SELECT id FROM documents WHERE subject_id = ?)", args: [id] },
      { sql: "DELETE FROM document_pages WHERE document_id IN (SELECT id FROM documents WHERE subject_id = ?)", args: [id] },
      { sql: "DELETE FROM quiz_attempts WHERE quiz_id IN (SELECT id FROM quizzes WHERE subject_id = ?)", args: [id] },
      { sql: "DELETE FROM quizzes WHERE subject_id = ?", args: [id] },
      { sql: "DELETE FROM flashcards WHERE subject_id = ?", args: [id] },
      { sql: "DELETE FROM summaries WHERE subject_id = ?", args: [id] },
      { sql: "UPDATE conversations SET subject_id = NULL WHERE subject_id = ?", args: [id] },
      { sql: "DELETE FROM documents WHERE subject_id = ?", args: [id] },
      { sql: "DELETE FROM topics WHERE subject_id = ?", args: [id] },
      { sql: "DELETE FROM subjects WHERE id = ?", args: [id] },
    ],
    "write",
  );
}

/** Tauscht die Position mit dem Nachbarn in der aktiven Liste. */
export async function moveSubject(db: Client, id: string, direction: "up" | "down"): Promise<void> {
  const list = await listSubjects(db);
  const i = list.findIndex((s) => s.id === id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= list.length) return;
  // Positionen neu durchnummerieren, damit gleiche sort_order-Werte keine Rolle spielen.
  const order = list.map((s) => s.id);
  [order[i], order[j]] = [order[j]!, order[i]!];
  await db.batch(
    order.map((sid, idx) => ({ sql: "UPDATE subjects SET sort_order = ? WHERE id = ?", args: [idx, sid] })),
    "write",
  );
}

/** Legt mehrere Fächer an, überspringt bereits vorhandene Namen. */
export async function createManySubjects(db: Client, inputs: SubjectInput[]): Promise<number> {
  let created = 0;
  for (const input of inputs) {
    try {
      await createSubject(db, input);
      created++;
    } catch (e) {
      if (!(e instanceof DuplicateNameError)) throw e;
    }
  }
  return created;
}
