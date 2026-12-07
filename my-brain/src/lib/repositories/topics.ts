import type { Client, Row } from "@libsql/client";
import type { Semester, SubjectColor, SubjectIcon, TopicStatus } from "../catalog";
import type { TopicInput } from "../validation";
import { NotFoundError, newId, now, num, str } from "./util";

export type Topic = {
  id: string;
  subjectId: string;
  title: string;
  description: string;
  semester: Semester | "";
  status: TopicStatus;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type RecentTopic = Topic & { subjectName: string; subjectColor: SubjectColor; subjectIcon: SubjectIcon };

function toTopic(r: Row): Topic {
  return {
    id: str(r, "id"),
    subjectId: str(r, "subject_id"),
    title: str(r, "title"),
    description: str(r, "description"),
    semester: str(r, "semester") as Semester | "",
    status: str(r, "status") as TopicStatus,
    sortOrder: num(r, "sort_order"),
    createdAt: str(r, "created_at"),
    updatedAt: str(r, "updated_at"),
  };
}

export async function listTopics(db: Client, subjectId: string): Promise<Topic[]> {
  const res = await db.execute({
    sql: "SELECT * FROM topics WHERE subject_id = ? ORDER BY sort_order, created_at",
    args: [subjectId],
  });
  return res.rows.map(toTopic);
}

export async function getTopic(db: Client, id: string): Promise<Topic | null> {
  const res = await db.execute({ sql: "SELECT * FROM topics WHERE id = ?", args: [id] });
  return res.rows[0] ? toTopic(res.rows[0]) : null;
}

export async function createTopic(db: Client, subjectId: string, input: TopicInput): Promise<Topic> {
  const subj = await db.execute({ sql: "SELECT id FROM subjects WHERE id = ?", args: [subjectId] });
  if (!subj.rows.length) throw new NotFoundError("Fach nicht gefunden.");
  const n = await db.execute({
    sql: "SELECT COALESCE(MAX(sort_order), -1) + 1 AS n FROM topics WHERE subject_id = ?",
    args: [subjectId],
  });
  const id = newId();
  const ts = now();
  await db.execute({
    sql: `INSERT INTO topics (id, subject_id, title, description, semester, status, sort_order, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [id, subjectId, input.title, input.description, input.semester, input.status, num(n.rows[0]!, "n"), ts, ts],
  });
  return (await getTopic(db, id))!;
}

export async function updateTopic(db: Client, id: string, input: TopicInput): Promise<Topic> {
  const res = await db.execute({
    sql: "UPDATE topics SET title = ?, description = ?, semester = ?, status = ?, updated_at = ? WHERE id = ?",
    args: [input.title, input.description, input.semester, input.status, now(), id],
  });
  if (res.rowsAffected === 0) throw new NotFoundError("Thema nicht gefunden.");
  return (await getTopic(db, id))!;
}

export async function setTopicStatus(db: Client, id: string, status: TopicStatus): Promise<void> {
  await db.execute({ sql: "UPDATE topics SET status = ?, updated_at = ? WHERE id = ?", args: [status, now(), id] });
}

/** Löscht das Thema; zugeordnete Dokumente bleiben im Fach erhalten (ohne Thema). */
export async function deleteTopic(db: Client, id: string): Promise<void> {
  await db.batch(
    [
      { sql: "UPDATE documents SET topic_id = NULL WHERE topic_id = ?", args: [id] },
      { sql: "UPDATE summaries SET topic_id = NULL WHERE topic_id = ?", args: [id] },
      { sql: "UPDATE flashcards SET topic_id = NULL WHERE topic_id = ?", args: [id] },
      { sql: "UPDATE quizzes SET topic_id = NULL WHERE topic_id = ?", args: [id] },
      { sql: "DELETE FROM topics WHERE id = ?", args: [id] },
    ],
    "write",
  );
}

/** Zuletzt bearbeitete Themen aktiver Fächer. */
export async function recentTopics(db: Client, limit = 6): Promise<RecentTopic[]> {
  const res = await db.execute({
    sql: `SELECT t.*, s.name AS subject_name, s.color AS subject_color, s.icon AS subject_icon
          FROM topics t JOIN subjects s ON s.id = t.subject_id
          WHERE s.archived = 0 ORDER BY t.updated_at DESC LIMIT ?`,
    args: [limit],
  });
  return res.rows.map((r) => ({
    ...toTopic(r),
    subjectName: str(r, "subject_name"),
    subjectColor: str(r, "subject_color") as SubjectColor,
    subjectIcon: str(r, "subject_icon") as SubjectIcon,
  }));
}
