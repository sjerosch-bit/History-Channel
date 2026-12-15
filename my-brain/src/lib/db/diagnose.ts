import "server-only";
import { databaseAuthToken, databaseUrl } from "./client";

/** Welche Einstellungen sind gesetzt? Nur Namen und ja/nein – nie Werte. */
export function configOverview(): { name: string; set: boolean; note?: string }[] {
  const has = (k: string) => Boolean(process.env[k]?.trim());
  return [
    { name: "APP_PASSWORD", set: has("APP_PASSWORD") },
    { name: "AUTH_SECRET", set: (process.env.AUTH_SECRET?.length ?? 0) >= 32 },
    { name: "TURSO_DATABASE_URL", set: !databaseUrl().startsWith("file:"), note: "oder DATABASE_URL" },
    { name: "TURSO_AUTH_TOKEN", set: Boolean(databaseAuthToken()), note: "oder DATABASE_AUTH_TOKEN" },
    { name: "BLOB_STORE_ID", set: has("BLOB_STORE_ID") || has("BLOB_READ_WRITE_TOKEN"), note: "oder BLOB_READ_WRITE_TOKEN" },
    { name: "ANTHROPIC_API_KEY", set: has("ANTHROPIC_API_KEY"), note: "optional" },
  ];
}

/** Fehlermeldung ohne mögliche Geheimnisse (Tokens, Zugangsdaten in URLs). */
export function safeErrorMessage(e: unknown): string {
  const raw = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
  let msg = raw;
  for (const k of ["TURSO_AUTH_TOKEN", "DATABASE_AUTH_TOKEN", "AUTH_SECRET", "APP_PASSWORD", "BLOB_READ_WRITE_TOKEN", "ANTHROPIC_API_KEY"]) {
    const v = process.env[k]?.trim();
    if (v && v.length >= 6) msg = msg.split(v).join("[verborgen]");
  }
  msg = msg.replace(/eyJ[\w-]+\.[\w-]+\.[\w-]+/g, "[verborgen]").replace(/\/\/[^/\s@]+@/g, "//[verborgen]@");
  return msg.slice(0, 600);
}

/** Namen (nie Werte) aller Variablen, die nach Datenbank oder Speicher aussehen – hilft bei abweichenden Namen. */
export function relatedVariableNames(): string[] {
  return Object.keys(process.env)
    .filter((n) => /TURSO|LIBSQL|DATABASE|POSTGRES|BLOB|KV_|REDIS|STORAGE/.test(n))
    .sort();
}
