import type { Client, Row } from "@libsql/client";
import type { StoredAnswer } from "../ai/format";
import type { CardDraft, CardSource, QuizQuestion } from "../learn/generate";
import { nextReview } from "../learn/leitner";
import { newId, now, NotFoundError, num, str } from "./util";

const nullable = (r: Row, k: string) => (r[k] == null ? null : String(r[k]));

// ---------- Lernzettel ----------
export type Summary = {
  id: string; subjectId: string; topicId: string | null; documentId: string | null;
  title: string; answer: StoredAnswer; model: string; costUsd: number; createdAt: string;
};

const toSummary = (r: Row): Summary => ({
  id: str(r, "id"), subjectId: str(r, "subject_id"), topicId: nullable(r, "topic_id"), documentId: nullable(r, "document_id"),
  title: str(r, "title"), answer: JSON.parse(str(r, "answer_json")), model: str(r, "model"), costUsd: num(r, "cost_usd"), createdAt: str(r, "created_at"),
});

export async function saveSummary(db: Client, s: Omit<Summary, "id" | "createdAt">): Promise<string> {
  const id = newId();
  await db.execute({
    sql: "INSERT INTO summaries (id, subject_id, topic_id, document_id, title, answer_json, model, cost_usd, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    args: [id, s.subjectId, s.topicId, s.documentId, s.title, JSON.stringify(s.answer), s.model, s.costUsd, now()],
  });
  return id;
}
export async function getSummary(db: Client, id: string): Promise<Summary | null> {
  const r = await db.execute({ sql: "SELECT * FROM summaries WHERE id = ?", args: [id] });
  return r.rows[0] ? toSummary(r.rows[0]) : null;
}
export async function listSummaries(db: Client, subjectId: string): Promise<Summary[]> {
  const r = await db.execute({ sql: "SELECT * FROM summaries WHERE subject_id = ? ORDER BY created_at DESC", args: [subjectId] });
  return r.rows.map(toSummary);
}
export async function deleteSummary(db: Client, id: string): Promise<void> {
  await db.execute({ sql: "DELETE FROM summaries WHERE id = ?", args: [id] });
}

// ---------- Karteikarten ----------
export type Flashcard = {
  id: string; subjectId: string; topicId: string | null; topicTitle: string;
  front: string; back: string; source: CardSource | null; general: boolean; origin: "ai" | "manual";
  box: number; dueOn: string; reviews: number; lapses: number;
};

const toCard = (r: Row): Flashcard => ({
  id: str(r, "id"), subjectId: str(r, "subject_id"), topicId: nullable(r, "topic_id"), topicTitle: str(r, "topic_title"),
  front: str(r, "front"), back: str(r, "back"), source: r.source_json ? JSON.parse(String(r.source_json)) : null,
  general: num(r, "general") === 1, origin: str(r, "origin") as Flashcard["origin"],
  box: num(r, "box"), dueOn: str(r, "due_on"), reviews: num(r, "reviews"), lapses: num(r, "lapses"),
});

const CARD_SELECT = "SELECT f.*, COALESCE(t.title, '') AS topic_title FROM flashcards f LEFT JOIN topics t ON t.id = f.topic_id";

export async function addCards(db: Client, subjectId: string, topicId: string | null, cards: CardDraft[], origin: "ai" | "manual", today: string): Promise<number> {
  if (!cards.length) return 0;
  const ts = now();
  await db.batch(cards.map((c) => ({
    sql: "INSERT INTO flashcards (id, subject_id, topic_id, front, back, source_json, general, origin, box, due_on, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)",
    args: [newId(), subjectId, topicId, c.front, c.back, c.source ? JSON.stringify(c.source) : null, c.general ? 1 : 0, origin, today, ts, ts],
  })), "write");
  return cards.length;
}
export async function listCards(db: Client, subjectId: string, topicId?: string): Promise<Flashcard[]> {
  const r = await db.execute({
    sql: `${CARD_SELECT} WHERE f.subject_id = ? ${topicId ? "AND f.topic_id = ?" : ""} ORDER BY f.created_at, f.rowid`,
    args: topicId ? [subjectId, topicId] : [subjectId],
  });
  return r.rows.map(toCard);
}
export async function dueCards(db: Client, subjectId: string, today: string, limit = 50): Promise<Flashcard[]> {
  const r = await db.execute({ sql: `${CARD_SELECT} WHERE f.subject_id = ? AND f.due_on <= ? ORDER BY f.box, f.due_on, f.rowid LIMIT ?`, args: [subjectId, today, limit] });
  return r.rows.map(toCard);
}
export async function getCard(db: Client, id: string): Promise<Flashcard | null> {
  const r = await db.execute({ sql: `${CARD_SELECT} WHERE f.id = ?`, args: [id] });
  return r.rows[0] ? toCard(r.rows[0]) : null;
}
export async function updateCard(db: Client, id: string, front: string, back: string): Promise<void> {
  const r = await db.execute({ sql: "UPDATE flashcards SET front = ?, back = ?, updated_at = ? WHERE id = ?", args: [front, back, now(), id] });
  if (!r.rowsAffected) throw new NotFoundError("Karte nicht gefunden.");
}
export async function deleteCard(db: Client, id: string): Promise<void> {
  await db.execute({ sql: "DELETE FROM flashcards WHERE id = ?", args: [id] });
}
export async function reviewCard(db: Client, id: string, known: boolean, today: string): Promise<{ box: number; dueOn: string }> {
  const card = await getCard(db, id);
  if (!card) throw new NotFoundError("Karte nicht gefunden.");
  const next = nextReview(card.box, known, today);
  await db.execute({
    sql: "UPDATE flashcards SET box = ?, due_on = ?, reviews = reviews + 1, lapses = lapses + ?, updated_at = ? WHERE id = ?",
    args: [next.box, next.dueOn, known ? 0 : 1, now(), id],
  });
  return next;
}

// ---------- Abfragen ----------
export type Quiz = {
  id: string; subjectId: string; topicId: string | null; documentId: string | null; title: string;
  questions: QuizQuestion[]; model: string; costUsd: number; createdAt: string;
  attempts: number; bestScore: number | null; lastScore: number | null;
};

const QUIZ_SELECT = `SELECT q.*,
  (SELECT COUNT(*) FROM quiz_attempts a WHERE a.quiz_id = q.id) AS attempts,
  (SELECT MAX(score) FROM quiz_attempts a WHERE a.quiz_id = q.id) AS best,
  (SELECT score FROM quiz_attempts a WHERE a.quiz_id = q.id ORDER BY created_at DESC LIMIT 1) AS last
  FROM quizzes q`;
const toQuiz = (r: Row): Quiz => ({
  id: str(r, "id"), subjectId: str(r, "subject_id"), topicId: nullable(r, "topic_id"), documentId: nullable(r, "document_id"),
  title: str(r, "title"), questions: JSON.parse(str(r, "questions_json")), model: str(r, "model"), costUsd: num(r, "cost_usd"), createdAt: str(r, "created_at"),
  attempts: num(r, "attempts"), bestScore: r.best == null ? null : num(r, "best"), lastScore: r.last == null ? null : num(r, "last"),
});

export async function saveQuiz(db: Client, q: { subjectId: string; topicId: string | null; documentId: string | null; title: string; questions: QuizQuestion[]; model: string; costUsd: number }): Promise<string> {
  const id = newId();
  await db.execute({
    sql: "INSERT INTO quizzes (id, subject_id, topic_id, document_id, title, questions_json, model, cost_usd, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    args: [id, q.subjectId, q.topicId, q.documentId, q.title, JSON.stringify(q.questions), q.model, q.costUsd, now()],
  });
  return id;
}
export async function getQuiz(db: Client, id: string): Promise<Quiz | null> {
  const r = await db.execute({ sql: `${QUIZ_SELECT} WHERE q.id = ?`, args: [id] });
  return r.rows[0] ? toQuiz(r.rows[0]) : null;
}
export async function listQuizzes(db: Client, subjectId: string): Promise<Quiz[]> {
  const r = await db.execute({ sql: `${QUIZ_SELECT} WHERE q.subject_id = ? ORDER BY q.created_at DESC`, args: [subjectId] });
  return r.rows.map(toQuiz);
}
export async function deleteQuiz(db: Client, id: string): Promise<void> {
  await db.batch([
    { sql: "DELETE FROM quiz_attempts WHERE quiz_id = ?", args: [id] },
    { sql: "DELETE FROM quizzes WHERE id = ?", args: [id] },
  ], "write");
}
/** Wertet die Antworten auf dem Server aus (die Lösung kommt nicht vom Browser). */
export async function recordAttempt(db: Client, quizId: string, answers: number[]): Promise<{ score: number; total: number }> {
  const quiz = await getQuiz(db, quizId);
  if (!quiz) throw new NotFoundError("Abfrage nicht gefunden.");
  const total = quiz.questions.length;
  const clean = quiz.questions.map((_, i) => (Number.isInteger(answers[i]) ? answers[i] : -1));
  const score = quiz.questions.reduce((s, q, i) => s + (clean[i] === q.correct ? 1 : 0), 0);
  await db.execute({
    sql: "INSERT INTO quiz_attempts (id, quiz_id, answers_json, score, total, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    args: [newId(), quizId, JSON.stringify(clean), score, total, now()],
  });
  return { score, total };
}

// ---------- Übersicht ----------
export type LearnStats = { subjectId: string; cards: number; due: number; mastered: number; summaries: number; quizzes: number };

export async function learnStats(db: Client, today: string): Promise<Map<string, LearnStats>> {
  const r = await db.execute({
    sql: `SELECT s.id,
      (SELECT COUNT(*) FROM flashcards f WHERE f.subject_id = s.id) AS cards,
      (SELECT COUNT(*) FROM flashcards f WHERE f.subject_id = s.id AND f.due_on <= ?) AS due,
      (SELECT COUNT(*) FROM flashcards f WHERE f.subject_id = s.id AND f.box >= 4) AS mastered,
      (SELECT COUNT(*) FROM summaries x WHERE x.subject_id = s.id) AS summaries,
      (SELECT COUNT(*) FROM quizzes q WHERE q.subject_id = s.id) AS quizzes
      FROM subjects s`,
    args: [today],
  });
  return new Map(r.rows.map((row) => [str(row, "id"), {
    subjectId: str(row, "id"), cards: num(row, "cards"), due: num(row, "due"), mastered: num(row, "mastered"),
    summaries: num(row, "summaries"), quizzes: num(row, "quizzes"),
  }]));
}
