import "server-only";
import { createClient, type Client } from "@libsql/client";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { migrate } from "./migrations";

/** Lokal: Datei unter data/. In der Cloud: Turso (libsql://…) – auch über die Namen, die die Vercel-Integration setzt. */
export function databaseUrl(): string {
  return process.env.DATABASE_URL?.trim() || process.env.TURSO_DATABASE_URL?.trim() || "file:data/mybrain.db";
}

export function databaseAuthToken(): string | undefined {
  return process.env.DATABASE_AUTH_TOKEN?.trim() || process.env.TURSO_AUTH_TOKEN?.trim() || undefined;
}

export function databaseMode(): "local-file" | "remote" {
  return databaseUrl().startsWith("file:") ? "local-file" : "remote";
}

const globalForDb = globalThis as unknown as { __mybrainDb?: Promise<Client> };

async function open(): Promise<Client> {
  const url = databaseUrl();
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
