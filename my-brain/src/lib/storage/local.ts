import { createReadStream } from "node:fs";
import { mkdir, readFile, rm, stat } from "node:fs/promises";
import path from "node:path";
import type { FileStorage } from "./types";

/** Speichert Dateien unter data/uploads (nur lokal sinnvoll – in der Cloud nicht dauerhaft). */
export class LocalStorage implements FileStorage {
  readonly driver = "local" as const;
  constructor(private readonly baseDir: string) {}

  /** Schlüssel → absoluter Pfad; verhindert Ausbrüche aus dem Upload-Ordner. */
  pathFor(key: string): string {
    const base = path.resolve(this.baseDir);
    const full = path.resolve(base, key);
    if (!full.startsWith(base + path.sep)) throw new Error("Ungültiger Speicherschlüssel.");
    return full;
  }

  async uploadTarget({ documentId }: { documentId: string }) {
    return { kind: "put" as const, url: `/api/dokumente/${documentId}/upload`, headers: {} };
  }

  async size(key: string) {
    try {
      return (await stat(this.pathFor(key))).size;
    } catch {
      return null;
    }
  }

  async read(key: string) {
    return new Uint8Array(await readFile(this.pathFor(key)));
  }

  async delete(key: string) {
    const file = this.pathFor(key);
    await rm(file, { force: true });
    await rm(path.dirname(file), { recursive: true, force: true }).catch(() => {});
  }

  async downloadUrl() {
    return null;
  }

  async ensureDir(key: string) {
    await mkdir(path.dirname(this.pathFor(key)), { recursive: true });
  }

  stream(key: string) {
    return createReadStream(this.pathFor(key));
  }
}
