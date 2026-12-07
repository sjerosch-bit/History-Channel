"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "../db/client";
import { requireSession } from "../auth/session";
import { setBudget, setDefaultModel } from "../ai/budget";
import { deleteConversation } from "../repositories/conversations";
import type { FormState } from "./types";

export async function deleteConversationAction(fd: FormData): Promise<void> {
  await requireSession();
  const id = String(fd.get("id") ?? "");
  if (id) await deleteConversation(await getDb(), id);
  revalidatePath("/fragen");
  redirect("/fragen");
}

const budgetSchema = z
  .string()
  .trim()
  .transform((s) => Number(s.replace(",", ".")))
  .pipe(z.number({ error: "Bitte eine Zahl eingeben." }).min(0, "Das Limit kann nicht negativ sein.").max(500, "Höchstens 500 $."));

export async function saveBudgetAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireSession();
  const parsed = budgetSchema.safeParse(String(fd.get("budget") ?? ""));
  if (!parsed.success || Number.isNaN(parsed.data)) {
    return { errors: { budget: parsed.success ? "Bitte eine Zahl eingeben." : parsed.error.issues[0].message } };
  }
  await setBudget(await getDb(), Math.round(parsed.data * 100) / 100);
  revalidatePath("/", "layout");
  return { ok: true, message: "Limit gespeichert." };
}

export async function saveDefaultModelAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireSession();
  const v = z.enum(["auto", "haiku", "sonnet", "opus"]).safeParse(fd.get("defaultModel"));
  if (!v.success) return { errors: { defaultModel: "Bitte eine Auswahl treffen." } };
  await setDefaultModel(await getDb(), v.data);
  revalidatePath("/", "layout");
  return { ok: true, message: "Vorauswahl gespeichert." };
}
