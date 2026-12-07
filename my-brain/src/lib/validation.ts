import { z } from "zod";
import { COLOR_KEYS, LEVEL_KEYS, SEMESTER_KEYS, SUBJECT_ICONS, TOPIC_STATUS_KEYS } from "./catalog";

const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `${label} darf höchstens ${max} Zeichen lang sein.`).default("");

export const subjectInputSchema = z.object({
  name: z.string().trim().min(1, "Bitte einen Namen eingeben.").max(60, "Der Name darf höchstens 60 Zeichen lang sein."),
  shortName: optionalText(6, "Das Kürzel"),
  color: z.enum(COLOR_KEYS, { error: "Bitte eine Farbe wählen." }),
  icon: z.enum(SUBJECT_ICONS, { error: "Bitte ein Symbol wählen." }),
  level: z.enum(LEVEL_KEYS).default("none"),
  teacher: optionalText(80, "Die Lehrkraft"),
  description: optionalText(500, "Die Beschreibung"),
  examNumber: z
    .union([z.literal(""), z.coerce.number().int().min(1).max(5)])
    .transform((v) => (v === "" ? null : v))
    .default(null),
});
export type SubjectInput = z.output<typeof subjectInputSchema>;

export const topicInputSchema = z.object({
  title: z.string().trim().min(1, "Bitte einen Titel eingeben.").max(120, "Der Titel darf höchstens 120 Zeichen lang sein."),
  description: optionalText(1000, "Die Beschreibung"),
  semester: z.union([z.literal(""), z.enum(SEMESTER_KEYS)]).default(""),
  status: z.enum(TOPIC_STATUS_KEYS).default("open"),
});
export type TopicInput = z.output<typeof topicInputSchema>;

export const settingsInputSchema = z.object({
  studentName: optionalText(40, "Der Name"),
  abiturDate: z
    .union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ungültiges Datum.")])
    .default(""),
});
export type SettingsInput = z.output<typeof settingsInputSchema>;

/** FormData → einfaches Objekt (nur Strings). */
export function formToObject(fd: FormData, keys: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of keys) {
    const v = fd.get(k);
    if (typeof v === "string") out[k] = v;
  }
  return out;
}

/** Zod-Fehler → { feld: erste Meldung } */
export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = String(issue.path[0] ?? "_");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
