import { createClient } from "@libsql/client";
import { migrate } from "@/lib/db/migrations";
import { subjectInputSchema, topicInputSchema } from "@/lib/validation";

export async function testDb() {
  const db = createClient({ url: ":memory:" });
  await db.execute("PRAGMA foreign_keys = ON");
  await migrate(db);
  return db;
}

export const subj = (o: Record<string, unknown> = {}) =>
  subjectInputSchema.parse({ name: "Mathematik", color: "blue", icon: "calculator", ...o });
export const topic = (o: Record<string, unknown> = {}) => topicInputSchema.parse({ title: "Analysis", ...o });
