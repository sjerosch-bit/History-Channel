"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "../db/client";
import { requireSession } from "../auth/session";
import { todayIso } from "../dates";
import { addCards, deleteCard, deleteQuiz, deleteSummary, getQuiz, getSummary, recordAttempt, reviewCard, updateCard } from "../repositories/learn";
import { getSubject } from "../repositories/subjects";
import { getTopic } from "../repositories/topics";
import type { FormState } from "./types";

const cardSchema = z.object({
  front: z.string().trim().min(1, "Bitte die Vorderseite ausfüllen.").max(500, "Höchstens 500 Zeichen."),
  back: z.string().trim().min(1, "Bitte die Rückseite ausfüllen.").max(2000, "Höchstens 2000 Zeichen."),
});

function cardErrors(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of err.issues) out[String(i.path[0])] ??= i.message;
  return out;
}

export async function addCardAction(_p: FormState, fd: FormData): Promise<FormState> {
  await requireSession();
  const db = await getDb();
  const subjectId = String(fd.get("subjectId") ?? "");
  const topicId = String(fd.get("topicId") ?? "") || null;
  if (!(await getSubject(db, subjectId))) return { errors: { _: "Fach nicht gefunden." } };
  if (topicId) {
    const t = await getTopic(db, topicId);
    if (!t || t.subjectId !== subjectId) return { errors: { topicId: "Thema gehört nicht zu diesem Fach." } };
  }
  const parsed = cardSchema.safeParse({ front: fd.get("front"), back: fd.get("back") });
  if (!parsed.success) return { errors: cardErrors(parsed.error) };
  await addCards(db, subjectId, topicId, [{ ...parsed.data, source: null, general: false }], "manual", todayIso());
  revalidatePath(`/lernen/${subjectId}`);
  return { ok: true, message: "Karte angelegt." };
}

export async function updateCardAction(_p: FormState, fd: FormData): Promise<FormState> {
  await requireSession();
  const parsed = cardSchema.safeParse({ front: fd.get("front"), back: fd.get("back") });
  if (!parsed.success) return { errors: cardErrors(parsed.error) };
  await updateCard(await getDb(), String(fd.get("id") ?? ""), parsed.data.front, parsed.data.back);
  revalidatePath("/lernen", "layout");
  return { ok: true, message: "Gespeichert." };
}

export async function deleteCardAction(fd: FormData): Promise<void> {
  await requireSession();
  await deleteCard(await getDb(), String(fd.get("id") ?? ""));
  revalidatePath("/lernen", "layout");
}

/** Bewertung einer Karte in der Wiederholung. */
export async function reviewCardAction(id: string, known: boolean): Promise<{ box: number; dueOn: string }> {
  await requireSession();
  const r = await reviewCard(await getDb(), id, known, todayIso());
  revalidatePath("/lernen", "layout");
  return r;
}

export async function submitQuizAction(quizId: string, answers: number[]): Promise<{ score: number; total: number }> {
  await requireSession();
  const r = await recordAttempt(await getDb(), quizId, answers.slice(0, 50));
  revalidatePath("/lernen", "layout");
  return r;
}

export async function deleteSummaryAction(fd: FormData): Promise<void> {
  await requireSession();
  const db = await getDb();
  const s = await getSummary(db, String(fd.get("id") ?? ""));
  if (s) await deleteSummary(db, s.id);
  revalidatePath("/lernen", "layout");
  redirect(s ? `/lernen/${s.subjectId}` : "/lernen");
}

export async function deleteQuizAction(fd: FormData): Promise<void> {
  await requireSession();
  const db = await getDb();
  const q = await getQuiz(db, String(fd.get("id") ?? ""));
  if (q) await deleteQuiz(db, q.id);
  revalidatePath("/lernen", "layout");
  redirect(q ? `/lernen/${q.subjectId}` : "/lernen");
}
