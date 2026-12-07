import type { Client } from "@libsql/client";
import type { SettingsInput } from "../validation";

export type Settings = { studentName: string; abiturDate: string };

const KEYS = { studentName: "student_name", abiturDate: "abitur_date" } as const;

export async function getSettings(db: Client): Promise<Settings> {
  const res = await db.execute("SELECT key, value FROM settings");
  const map = new Map(res.rows.map((r) => [String(r.key), String(r.value)]));
  return { studentName: map.get(KEYS.studentName) ?? "", abiturDate: map.get(KEYS.abiturDate) ?? "" };
}

export async function saveSettings(db: Client, input: SettingsInput): Promise<void> {
  await db.batch(
    (Object.keys(KEYS) as (keyof typeof KEYS)[]).map((k) => ({
      sql: "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      args: [KEYS[k], input[k]],
    })),
    "write",
  );
}
