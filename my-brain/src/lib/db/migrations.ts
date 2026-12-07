import type { Client } from "@libsql/client";

/**
 * Versionierte Schema-Migrationen. Neue Funktionen (z. B. Dokumente in Phase 2)
 * bekommen eine neue Migration am Ende der Liste – bestehende nie ändern.
 */
export type Migration = { version: number; name: string; statements: string[] };

export const migrations: Migration[] = [
  {
    version: 1,
    name: "faecher_themen_einstellungen",
    statements: [
      `CREATE TABLE IF NOT EXISTS subjects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        short_name TEXT NOT NULL,
        color TEXT NOT NULL,
        icon TEXT NOT NULL,
        level TEXT NOT NULL DEFAULT 'none',
        teacher TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        exam_number INTEGER,
        archived INTEGER NOT NULL DEFAULT 0,
        sort_order INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS subjects_name_unique ON subjects (name COLLATE NOCASE)`,
      `CREATE TABLE IF NOT EXISTS topics (
        id TEXT PRIMARY KEY,
        subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        semester TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'open',
        sort_order INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS topics_subject_idx ON topics (subject_id, sort_order)`,
      `CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )`,
    ],
  },
  {
    version: 2,
    name: "dokumente",
    statements: [
      `CREATE TABLE IF NOT EXISTS documents (
        id TEXT PRIMARY KEY,
        subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
        topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL,
        title TEXT NOT NULL,
        original_name TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        kind TEXT NOT NULL,
        size_bytes INTEGER NOT NULL,
        storage_driver TEXT NOT NULL,
        storage_key TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'uploading',
        text_status TEXT NOT NULL DEFAULT 'pending',
        text_note TEXT NOT NULL DEFAULT '',
        page_count INTEGER,
        char_count INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS documents_subject_idx ON documents (subject_id, created_at)`,
      `CREATE INDEX IF NOT EXISTS documents_topic_idx ON documents (topic_id)`,
      // Text je Seite/Folie – Grundlage für spätere Quellenangaben („Skript.pdf, S. 3“).
      `CREATE TABLE IF NOT EXISTS document_pages (
        document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
        page_number INTEGER NOT NULL,
        text TEXT NOT NULL,
        PRIMARY KEY (document_id, page_number)
      )`,
    ],
  },
];

export async function migrate(db: Client): Promise<number[]> {
  await db.execute(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY, name TEXT NOT NULL, applied_at TEXT NOT NULL)`,
  );
  const res = await db.execute("SELECT version FROM schema_migrations");
  const applied = new Set(res.rows.map((r) => Number(r.version)));
  const ran: number[] = [];
  for (const m of migrations) {
    if (applied.has(m.version)) continue;
    await db.batch(
      [
        ...m.statements,
        {
          sql: "INSERT OR IGNORE INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)",
          args: [m.version, m.name, new Date().toISOString()],
        },
      ],
      "write",
    );
    ran.push(m.version);
  }
  return ran;
}
