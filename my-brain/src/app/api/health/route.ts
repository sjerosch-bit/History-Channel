import { getDb, databaseMode } from "@/lib/db/client";

/** Technischer Statuscheck (ohne persönliche Daten). */
export async function GET() {
  try {
    const db = await getDb();
    await db.execute("SELECT 1");
    return Response.json({ ok: true, database: databaseMode() });
  } catch {
    return Response.json({ ok: false, database: databaseMode() }, { status: 503 });
  }
}
