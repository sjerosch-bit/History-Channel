/**
 * Upload-Ziel für den Browser:
 * - "put": direkter PUT an eine URL (lokal oder signierte R2-URL)
 * - "vercel-blob": Upload mit kurzlebigem, auf genau diese Datei beschränktem Client-Token (privater Blob-Speicher)
 */
export type UploadTarget =
  | { kind: "put"; url: string; headers: Record<string, string> }
  | { kind: "vercel-blob"; pathname: string; clientToken: string; contentType: string }
  | { kind: "vercel-blob-presigned"; pathname: string; handleUploadUrl: string; contentType: string };

export type StorageDriver = "local" | "r2" | "blob";

/** Gemeinsame Schnittstelle für lokalen Speicher, Cloudflare R2 und Vercel Blob. */
export interface FileStorage {
  readonly driver: StorageDriver;
  /** Ziel für den direkten Upload aus dem Browser. */
  uploadTarget(input: { documentId: string; key: string; contentType: string; size: number }): Promise<UploadTarget>;
  /** Größe in Bytes oder null, wenn die Datei fehlt. */
  size(key: string): Promise<number | null>;
  read(key: string): Promise<Uint8Array>;
  delete(key: string): Promise<void>;
  /** Kurzlebige Download-URL (R2, Blob) oder null → Auslieferung über die App-Route (lokal). */
  downloadUrl(key: string, opts: { filename: string; contentType: string; inline: boolean }): Promise<string | null>;
}
