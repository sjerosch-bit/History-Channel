import type { Client } from "@libsql/client";
import type { StoredAnswer } from "../ai/format";
import type { Tier } from "../ai/models";
import { newId, now, num, str } from "./util";

export type ConversationItem = {
  id: string;
  title: string;
  subjectId: string | null;
  subjectName: string;
  messageCount: number;
  costUsd: number;
  updatedAt: string;
};

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  answer: StoredAnswer | null;
  tier: Tier | null;
  model: string;
  routed: boolean;
  costUsd: number;
  createdAt: string;
};

const SELECT = `SELECT c.id, c.title, c.subject_id, COALESCE(s.name, '') AS subject_name, c.updated_at,
  (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id) AS message_count,
  (SELECT COALESCE(SUM(cost_usd), 0) FROM messages m WHERE m.conversation_id = c.id) AS cost
  FROM conversations c LEFT JOIN subjects s ON s.id = c.subject_id`;

function toItem(r: Record<string, unknown>): ConversationItem {
  const row = r as never;
  return {
    id: str(row, "id"),
    title: str(row, "title"),
    subjectId: (r.subject_id as string | null) ?? null,
    subjectName: str(row, "subject_name"),
    messageCount: num(row, "message_count"),
    costUsd: num(row, "cost"),
    updatedAt: str(row, "updated_at"),
  };
}

export function titleFromQuestion(q: string): string {
  const t = q.replace(/\s+/g, " ").trim();
  return t.length > 80 ? `${t.slice(0, 79).trimEnd()}…` : t;
}

export async function createConversation(db: Client, subjectId: string | null, question: string): Promise<string> {
  const id = newId();
  const ts = now();
  await db.execute({
    sql: "INSERT INTO conversations (id, subject_id, title, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
    args: [id, subjectId, titleFromQuestion(question), ts, ts],
  });
  return id;
}

export async function getConversation(db: Client, id: string): Promise<ConversationItem | null> {
  const r = await db.execute({ sql: `${SELECT} WHERE c.id = ?`, args: [id] });
  return r.rows[0] ? toItem(r.rows[0]) : null;
}

export async function listConversations(db: Client, opts: { subjectId?: string; limit?: number } = {}): Promise<ConversationItem[]> {
  const r = await db.execute({
    sql: `${SELECT} ${opts.subjectId ? "WHERE c.subject_id = ?" : ""} ORDER BY c.updated_at DESC LIMIT ?`,
    args: opts.subjectId ? [opts.subjectId, opts.limit ?? 100] : [opts.limit ?? 100],
  });
  return r.rows.map(toItem);
}

export async function listMessages(db: Client, conversationId: string): Promise<Message[]> {
  const r = await db.execute({
    sql: "SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at, rowid",
    args: [conversationId],
  });
  return r.rows.map((row) => ({
    id: str(row, "id"),
    role: str(row, "role") as Message["role"],
    content: str(row, "content"),
    answer: row.answer_json ? (JSON.parse(String(row.answer_json)) as StoredAnswer) : null,
    tier: (row.tier as Tier | null) ?? null,
    model: str(row, "model"),
    routed: num(row, "routed") === 1,
    costUsd: num(row, "cost_usd"),
    createdAt: str(row, "created_at"),
  }));
}

export async function addUserMessage(db: Client, conversationId: string, content: string, routeCost: number): Promise<string> {
  const id = newId();
  const ts = now();
  await db.batch([
    { sql: "INSERT INTO messages (id, conversation_id, role, content, cost_usd, created_at) VALUES (?, ?, 'user', ?, ?, ?)", args: [id, conversationId, content, routeCost, ts] },
    { sql: "UPDATE conversations SET updated_at = ? WHERE id = ?", args: [ts, conversationId] },
  ], "write");
  return id;
}

export async function addAssistantMessage(
  db: Client,
  conversationId: string,
  m: { answer: StoredAnswer; tier: Tier; model: string; routed: boolean; costUsd: number },
): Promise<string> {
  const id = newId();
  const ts = now();
  const content = m.answer.blocks.map((b) => b.text).join("");
  await db.batch([
    {
      sql: "INSERT INTO messages (id, conversation_id, role, content, answer_json, tier, model, routed, cost_usd, created_at) VALUES (?, ?, 'assistant', ?, ?, ?, ?, ?, ?, ?)",
      args: [id, conversationId, content, JSON.stringify(m.answer), m.tier, m.model, m.routed ? 1 : 0, m.costUsd, ts],
    },
    { sql: "UPDATE conversations SET updated_at = ? WHERE id = ?", args: [ts, conversationId] },
  ], "write");
  return id;
}

export async function deleteConversation(db: Client, id: string): Promise<void> {
  await db.batch([
    { sql: "DELETE FROM messages WHERE conversation_id = ?", args: [id] },
    { sql: "DELETE FROM conversations WHERE id = ?", args: [id] },
  ], "write");
}
