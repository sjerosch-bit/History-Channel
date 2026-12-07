import "server-only";
import path from "node:path";
import { LocalStorage } from "./local";
import { R2Storage } from "./r2";
import type { FileStorage } from "./types";

export type StorageStatus =
  | { ready: true; driver: "local" | "r2"; label: string }
  | { ready: false; driver: "local" | "r2"; label: string; problem: string };

function r2Env() {
  const e = process.env;
  const endpoint = e.R2_ENDPOINT?.trim() || (e.R2_ACCOUNT_ID ? `https://${e.R2_ACCOUNT_ID.trim()}.r2.cloudflarestorage.com` : "");
  return {
    endpoint,
    accessKeyId: e.R2_ACCESS_KEY_ID?.trim() ?? "",
    secretAccessKey: e.R2_SECRET_ACCESS_KEY?.trim() ?? "",
    bucket: e.R2_BUCKET?.trim() ?? "",
  };
}

function driverName(): "local" | "r2" {
  const d = process.env.STORAGE_DRIVER?.trim().toLowerCase();
  if (d === "r2" || d === "local") return d;
  return process.env.R2_BUCKET ? "r2" : "local";
}

export function storageStatus(): StorageStatus {
  if (driverName() === "r2") {
    const c = r2Env();
    const missing = [
      !c.endpoint && "R2_ACCOUNT_ID",
      !c.accessKeyId && "R2_ACCESS_KEY_ID",
      !c.secretAccessKey && "R2_SECRET_ACCESS_KEY",
      !c.bucket && "R2_BUCKET",
    ].filter(Boolean);
    if (missing.length) return { ready: false, driver: "r2", label: "Cloudflare R2", problem: `Es fehlt: ${missing.join(", ")}` };
    return { ready: true, driver: "r2", label: `Cloudflare R2 (Bucket „${c.bucket}“)` };
  }
  if (process.env.VERCEL) {
    return { ready: false, driver: "local", label: "Lokaler Speicher", problem: "In der Cloud ist lokaler Speicher nicht dauerhaft – bitte R2 einrichten." };
  }
  return { ready: true, driver: "local", label: "Lokaler Ordner (data/uploads)" };
}

export function localUploadDir(): string {
  // Laufzeitpfad, nicht Teil des Builds (verhindert, dass das ganze Projekt ins Server-Paket kommt).
  return path.resolve(/*turbopackIgnore: true*/ process.env.STORAGE_DIR?.trim() || "data/uploads");
}

const cache: Partial<Record<"local" | "r2", FileStorage>> = {};

/** Speicher für einen bestimmten Treiber (Dokumente merken sich, wo sie liegen). */
export function storageFor(driver: "local" | "r2"): FileStorage {
  if (!cache[driver]) {
    cache[driver] = driver === "r2" ? new R2Storage(r2Env()) : new LocalStorage(localUploadDir());
  }
  return cache[driver]!;
}

/** Aktiver Speicher für neue Uploads – wirft, wenn er nicht eingerichtet ist. */
export function activeStorage(): FileStorage {
  const s = storageStatus();
  if (!s.ready) throw new Error(`Dateispeicher nicht eingerichtet: ${s.problem}`);
  return storageFor(s.driver);
}

export type { FileStorage } from "./types";
