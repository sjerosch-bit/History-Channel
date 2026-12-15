import "server-only";
import { createClient, type Client } from "@libsql/client";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { migrate } from "./migrations";

/** Lokal: Datei unter data/. In der Cloud: Turso (libsql://…) – auch über die Namen, die die Vercel-Integration setzt. */
export function databaseUrl(): string {
  return process.env.DATABASE_URL?.trim() || process.env.TURSO_DATABASE_URL?.trim() || prefixedTurso("URL") || "file:data/mybrain.db";
}

export function databaseAuthToken(): string | undefined {
  return process.env.DATABASE_AUTH_TOKEN?.trim() || process.env.TURSO_AUTH_TOKEN?.trim() || prefixedTurso("TOKEN") || undefined;
}

/**
 * Vercel-Integrationen setzen die Variablen manchmal mit Präfix (z. B. STORAGE_TURSO_DATABASE_URL)
 * oder unter LIBSQL_*. Gesucht wird nur nach Turso-/libSQL-Namen; die URL muss libsql:// sein.
 */
export function prefixedTurso(kind: "URL" | "TOKEN"): string | undefined {
  const keys = Object.keys(process.env).sort();
  if (kind === "URL") {
    const k = keys.find((n) => /(TURSO|LIBSQL).*_URL$/.test(n) && /^(libsql|https?|wss?):\/\//.test(process.env[n]?.trim() ?? ""));
    return k ? process.env[k]!.trim() : undefined;
  }
  const k = keys.find((n) => /(TURSO|LIBSQL).*_(AUTH_)?TOKEN$/.test(n) && process.env[n]?.trim());
  return k ? process.env[k]!.trim() : undefined;
}

export function databaseMode(): "local-file" | "remote" {
  return databaseUrl().startsWith("file:") ? "local-file" : "remote";
}

const globalForDb = globalThis as unknown as { __mybrainDb?: Promise<Client> };

/** Klare Meldung statt eines Absturzes beim Anlegen einer Datei auf dem schreibgeschützten Vercel-Server. */
export class DatabaseSetupError extends Error {}

async function open(): Promise<Client> {
  const url = databaseUrl();
  if (process.env.VERCEL && url.startsWith("file:")) {
    throw new DatabaseSetupError(
      "Keine Cloud-Datenbank verbunden: TURSO_DATABASE_URL (oder DATABASE_URL) fehlt. Turso im Vercel-Projekt unter Storage verbinden und neu bereitstellen.",
    );
  }
  if (url.startsWith("file:")) {
    const file = url.slice("file:".length);
    mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  }
  const client = createClient({ url, authToken: databaseAuthToken() });
  await client.execute("PRAGMA foreign_keys = ON");
  await migrate(client);
  return client;
}

/** Eine Verbindung pro Prozess; Schema wird beim ersten Zugriff migriert. */
export function getDb(): Promise<Client> {
  if (!globalForDb.__mybrainDb) {
    globalForDb.__mybrainDb = open().catch((err) => {
      globalForDb.__mybrainDb = undefined;
      throw err;
    });
  }
  return globalForDb.__mybrainDb;
}
