"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "../db/client";
import { requireSession } from "../auth/session";
import { DEFAULT_SUBJECTS } from "../catalog";
import * as subjects from "../repositories/subjects";
import { deleteDocumentRows, documentIdsForSubject } from "../repositories/documents";
import { storageFor } from "../storage";
import { DuplicateNameError } from "../repositories/util";
import { fieldErrors, formToObject, subjectInputSchema } from "../validation";
import type { FormState } from "./types";

const FIELDS = ["name", "shortName", "color", "icon", "level", "teacher", "description", "examNumber"];

function idFrom(fd: FormData): string {
  const id = fd.get("id");
  if (typeof id !== "string" || !id) throw new Error("ID fehlt.");
  return id;
}

export async function createSubjectAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireSession();
  const parsed = subjectInputSchema.safeParse(formToObject(fd, FIELDS));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  let id: string;
  try {
    id = (await subjects.createSubject(await getDb(), parsed.data)).id;
  } catch (e) {
    if (e instanceof DuplicateNameError) return { errors: { name: e.message } };
    throw e;
  }
  revalidatePath("/", "layout");
  redirect(`/faecher/${id}`);
}

export async function updateSubjectAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireSession();
  const id = idFrom(fd);
  const parsed = subjectInputSchema.safeParse(formToObject(fd, FIELDS));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  try {
    await subjects.updateSubject(await getDb(), id, parsed.data);
  } catch (e) {
    if (e instanceof DuplicateNameError) return { errors: { name: e.message } };
    throw e;
  }
  revalidatePath("/", "layout");
  redirect(`/faecher/${id}`);
}

export async function archiveSubjectAction(fd: FormData): Promise<void> {
  await requireSession();
  await subjects.setSubjectArchived(await getDb(), idFrom(fd), fd.get("archived") === "1");
  revalidatePath("/", "layout");
}

export async function deleteSubjectAction(fd: FormData): Promise<void> {
  await requireSession();
  const db = await getDb();
  const id = idFrom(fd);
  // Erst Dokumente (inkl. Dateien) entfernen, dann Fach und Themen.
  const files = await deleteDocumentRows(db, await documentIdsForSubject(db, id));
  await Promise.all(files.map((f) => storageFor(f.driver).delete(f.key).catch((e) => console.error("Datei konnte nicht gelöscht werden:", f.key, e))));
  await subjects.deleteSubject(db, id);
  revalidatePath("/", "layout");
  redirect("/faecher");
}

export async function moveSubjectAction(fd: FormData): Promise<void> {
  await requireSession();
  const dir = fd.get("direction") === "up" ? "up" : "down";
  await subjects.moveSubject(await getDb(), idFrom(fd), dir);
  revalidatePath("/", "layout");
}

export async function createDefaultSubjectsAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireSession();
  const chosen = new Set(fd.getAll("subject").map(String));
  const inputs = DEFAULT_SUBJECTS.filter((s) => chosen.has(s.name)).map((s) =>
    subjectInputSchema.parse({ name: s.name, shortName: s.shortName, color: s.color, icon: s.icon }),
  );
  if (!inputs.length) return { errors: { subject: "Bitte mindestens ein Fach auswählen." } };
  const created = await subjects.createManySubjects(await getDb(), inputs);
  revalidatePath("/", "layout");
  redirect(`/faecher?angelegt=${created}`);
}
