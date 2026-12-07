export type UploadTarget = { url: string; headers: Record<string, string> };

/** Gemeinsame Schnittstelle für lokalen Speicher und Cloudflare R2. */
export interface FileStorage {
  readonly driver: "local" | "r2";
  /** Ziel für den direkten Upload aus dem Browser (PUT). */
  uploadTarget(input: { documentId: string; key: string; contentType: string; size: number }): Promise<UploadTarget>;
  /** Größe in Bytes oder null, wenn die Datei fehlt. */
  size(key: string): Promise<number | null>;
  read(key: string): Promise<Uint8Array>;
  delete(key: string): Promise<void>;
  /** Kurzlebige Download-URL (R2) oder null → Auslieferung über die App-Route (lokal). */
  downloadUrl(key: string, opts: { filename: string; contentType: string; inline: boolean }): Promise<string | null>;
}
