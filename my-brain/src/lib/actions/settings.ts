"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "../db/client";
import { requireSession } from "../auth/session";
import { saveSettings } from "../repositories/settings";
import { fieldErrors, formToObject, settingsInputSchema } from "../validation";
import type { FormState } from "./types";

export async function saveSettingsAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireSession();
  const parsed = settingsInputSchema.safeParse(formToObject(fd, ["studentName", "abiturDate"]));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  await saveSettings(await getDb(), parsed.data);
  revalidatePath("/", "layout");
  return { ok: true, message: "Einstellungen gespeichert." };
}
