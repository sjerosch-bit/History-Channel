import "server-only";
import path from "node:path";
import { LocalStorage } from "./local";
import { BlobStorage } from "./blob";
import { R2Storage } from "./r2";
import type { FileStorage, StorageDriver } from "./types";

export type StorageStatus =
  | { ready: true; driver: StorageDriver; label: string }
  | { ready: false; driver: StorageDriver; label: string; problem: string };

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

function blobToken(): string {
  return process.env.BLOB_READ_WRITE_TOKEN?.trim() ?? "";
}

/** Neue Vercel-Stores: nur BLOB_STORE_ID, Anmeldung automatisch per OIDC. */
function blobStoreId(): string {
  return process.env.BLOB_STORE_ID?.trim() ?? "";
}

export function blobConfigured(): boolean {
  return Boolean(blobToken() || blobStoreId());
}

/** STORAGE_DRIVER gewinnt; sonst automatisch: R2 (wenn ein Bucket gesetzt ist), dann Vercel Blob, sonst lokal. */
export function driverName(): StorageDriver {
  const d = process.env.STORAGE_DRIVER?.trim().toLowerCase();
  if (d === "r2" || d === "local" || d === "blob") return d;
  if (process.env.R2_BUCKET?.trim()) return "r2";
  if (blobConfigured()) return "blob";
  return "local";
}

export function storageStatus(): StorageStatus {
  const driver = driverName();
  if (driver === "blob") {
    if (!blobConfigured()) return { ready: false, driver, label: "Vercel Blob", problem: "Es fehlt: BLOB_STORE_ID oder BLOB_READ_WRITE_TOKEN (Blob-Speicher im Vercel-Projekt verbinden und neu bereitstellen)" };
    return { ready: true, driver, label: "Vercel Blob (privat)" };
  }
  if (driver === "r2") {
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
    return { ready: false, driver: "local", label: "Lokaler Speicher", problem: "In der Cloud ist lokaler Speicher nicht dauerhaft – bitte Vercel Blob (privat) verbinden." };
  }
  return { ready: true, driver: "local", label: "Lokaler Ordner (data/uploads)" };
}

export function localUploadDir(): string {
  // Laufzeitpfad, nicht Teil des Builds (verhindert, dass das ganze Projekt ins Server-Paket kommt).
  return path.resolve(/*turbopackIgnore: true*/ process.env.STORAGE_DIR?.trim() || "data/uploads");
}

const cache: Partial<Record<StorageDriver, FileStorage>> = {};

/** Speicher für einen bestimmten Treiber (Dokumente merken sich, wo sie liegen). */
export function storageFor(driver: StorageDriver): FileStorage {
  if (!cache[driver]) {
    cache[driver] =
      driver === "r2" ? new R2Storage(r2Env()) : driver === "blob" ? new BlobStorage(blobToken() || undefined) : new LocalStorage(localUploadDir());
  }
  return cache[driver]!;
}

/** Aktiver Speicher für neue Uploads – wirft, wenn er nicht eingerichtet ist. */
export function activeStorage(): FileStorage {
  const s = storageStatus();
  if (!s.ready) throw new Error(`Dateispeicher nicht eingerichtet: ${s.problem}`);
  return storageFor(s.driver);
}

export type { FileStorage, StorageDriver } from "./types";
