"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireSession } from "../auth/session";
import { getDb } from "../db/client";
import { checkFile, extensionOf, titleFromFilename } from "../documents-catalog";
import { extractText, matchesSignature, type Extraction } from "../extract";
import * as docs from "../repositories/documents";
import { NotFoundError } from "../repositories/util";
import { activeStorage, storageFor } from "../storage";
import type { StorageDriver, UploadTarget } from "../storage/types";
import { fieldErrors } from "../validation";
import type { FormState } from "./types";

export type PrepareResult =
  | { ok: true; documentId: string; target: UploadTarget }
  | { ok: false; error: string };

const prepareSchema = z.object({
  subjectId: z.string().min(1),
  topicId: z.string().nullable(),
  name: z.string().min(1).max(255),
  size: z.number().int(),
});

/** Entfernt Dateien; Fehler beim Löschen blockieren nie die Datenbank-Aktion. */
async function removeFiles(files: { driver: StorageDriver; key: string }[]) {
  await Promise.all(files.map((f) => storageFor(f.driver).delete(f.key).catch((e) => console.error("Datei konnte nicht gelöscht werden:", f.key, e))));
}

/** Schritt 1: Datensatz anlegen und Upload-Ziel liefern (Datei geht direkt zum Speicher). */
export async function prepareUploadAction(input: z.input<typeof prepareSchema>): Promise<PrepareResult> {
  await requireSession();
  const parsed = prepareSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Ungültige Angaben." };
  const { subjectId, topicId, name, size } = parsed.data;
  const check = checkFile(name, size);
  if (!check.ok) return { ok: false, error: check.error };
  let storage;
  try {
    storage = activeStorage();
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
  const db = await getDb();
  // Liegengebliebene, abgebrochene Uploads aufräumen.
  await removeFiles(await docs.deleteDocumentRows(db, await docs.staleUploadIds(db)));
  try {
    const doc = await docs.createPendingDocument(db, {
      subjectId, topicId, title: titleFromFilename(name), originalName: name, mimeType: check.mime, kind: check.kind, sizeBytes: size, storageDriver: storage.driver,
    });
    const target = await storage.uploadTarget({ documentId: doc.id, key: doc.storageKey, contentType: check.mime, size });
    return { ok: true, documentId: doc.id, target };
  } catch (e) {
    if (e instanceof NotFoundError) return { ok: false, error: e.message };
    throw e;
  }
}

export type FinalizeResult = { ok: true; textStatus: docs.TextStatus; note: string } | { ok: false; error: string };

/** Schritt 2: Upload prüfen, Text auslesen, Dokument freischalten. Bei Fehlern wird alles wieder entfernt. */
export async function finalizeUploadAction(documentId: string): Promise<FinalizeResult> {
  await requireSession();
  const db = await getDb();
  const doc = await docs.getDocument(db, documentId);
  if (!doc || doc.status !== "uploading") return { ok: false, error: "Upload nicht gefunden." };
  const storage = storageFor(doc.storageDriver);
  const fail = async (error: string): Promise<FinalizeResult> => {
    await removeFiles(await docs.deleteDocumentRows(db, [doc.id]));
    return { ok: false, error };
  };

  const size = await storage.size(doc.storageKey);
  if (size === null) return fail("Die Datei ist beim Speicher nicht angekommen.");
  if (size !== doc.sizeBytes) return fail("Die Datei wurde unvollständig übertragen.");
  const bytes = await storage.read(doc.storageKey);
  if (!matchesSignature(doc.kind, bytes, extensionOf(doc.originalName))) {
    return fail("Der Inhalt passt nicht zur Dateiendung – die Datei ist beschädigt oder umbenannt.");
  }

  let ex: Extraction;
  try {
    ex = await extractText(doc.kind, bytes);
  } catch (e) {
    console.error("Textextraktion fehlgeschlagen:", doc.id, e);
    ex = { status: "no_text", pages: [], pageCount: null, note: "Text konnte nicht gelesen werden (Datei evtl. geschützt oder beschädigt). Die Datei selbst ist gespeichert." };
  }
  await docs.completeDocument(db, doc.id, ex);
  revalidatePath("/", "layout");
  return { ok: true, textStatus: ex.status, note: ex.note };
}

/** Abbruch durch den Nutzer oder fehlgeschlagener Upload. */
export async function cancelUploadAction(documentId: string): Promise<void> {
  await requireSession();
  const db = await getDb();
  const doc = await docs.getDocument(db, documentId);
  if (doc?.status === "uploading") await removeFiles(await docs.deleteDocumentRows(db, [doc.id]));
}

const metaSchema = z.object({
  title: z.string().trim().min(1, "Bitte einen Titel eingeben.").max(120, "Höchstens 120 Zeichen."),
  subjectId: z.string().min(1, "Bitte ein Fach wählen."),
  topicId: z.string().transform((v) => v || null),
});

export async function updateDocumentAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireSession();
  const id = String(fd.get("id") ?? "");
  const parsed = metaSchema.safeParse({ title: fd.get("title") ?? "", subjectId: fd.get("subjectId") ?? "", topicId: fd.get("topicId") ?? "" });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  try {
    await docs.updateDocumentMeta(await getDb(), id, parsed.data);
  } catch (e) {
    if (e instanceof NotFoundError) return { errors: { topicId: e.message } };
    throw e;
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Gespeichert." };
}

export async function deleteDocumentAction(fd: FormData): Promise<void> {
  await requireSession();
  const id = String(fd.get("id") ?? "");
  const db = await getDb();
  const doc = await docs.getDocument(db, id);
  if (!doc) redirect("/unterlagen");
  await removeFiles(await docs.deleteDocumentRows(db, [id]));
  revalidatePath("/", "layout");
  redirect(`/faecher/${doc.subjectId}`);
}
