import { BlobNotFoundError, del, get, getDownloadUrl, head, issueSignedToken, presignUrl } from "@vercel/blob";
import { generateClientTokenFromReadWriteToken } from "@vercel/blob/client";
import type { FileStorage, UploadTarget } from "./types";

export const UPLOAD_MINUTES = 15;
const DOWNLOAD_MINUTES = 5;

/**
 * Vercel Blob mit privatem Zugriff: Dateien sind nie öffentlich erreichbar.
 * Anmeldung beim Speicher: entweder BLOB_READ_WRITE_TOKEN oder – so richtet Vercel neue Stores ein –
 * automatisch über OIDC (BLOB_STORE_ID; das Token liefert Vercel pro Anfrage, es steht nirgends gespeichert).
 * - Upload: nur genau dieser Pfad, Typ und diese Größe, 15 Minuten gültig.
 * - Download: die App prüft den Login und leitet auf eine signierte URL um, die nach 5 Minuten verfällt.
 */
export class BlobStorage implements FileStorage {
  readonly driver = "blob" as const;
  /** token = Lese-/Schreib-Token; leer → OIDC über BLOB_STORE_ID. */
  constructor(private readonly token?: string) {}

  private get opts() {
    return this.token ? { token: this.token } : {};
  }

  async uploadTarget({ documentId, key, contentType, size }: { documentId: string; key: string; contentType: string; size: number }): Promise<UploadTarget> {
    if (!this.token) {
      // OIDC: der Browser holt sich die signierte Upload-Adresse über unsere Route (mit Login-Prüfung).
      return { kind: "vercel-blob-presigned", pathname: key, handleUploadUrl: `/api/dokumente/${documentId}/blob-upload`, contentType };
    }
    const clientToken = await generateClientTokenFromReadWriteToken({
      token: this.token,
      pathname: key,
      allowedContentTypes: [contentType],
      maximumSizeInBytes: size,
      addRandomSuffix: false,
      allowOverwrite: false,
      validUntil: Date.now() + UPLOAD_MINUTES * 60_000,
    });
    return { kind: "vercel-blob", pathname: key, clientToken, contentType };
  }

  /** Signierte Upload-Berechtigung für genau eine Datei (OIDC-Weg). */
  async uploadDelegation(key: string, contentType: string, size: number) {
    const validUntil = Date.now() + UPLOAD_MINUTES * 60_000;
    const token = await issueSignedToken({
      ...this.opts,
      pathname: key,
      operations: ["put"],
      validUntil,
      allowedContentTypes: [contentType],
      maximumSizeInBytes: size,
    });
    return {
      token,
      urlOptions: { validUntil, allowedContentTypes: [contentType], maximumSizeInBytes: size, addRandomSuffix: false, allowOverwrite: false },
    };
  }

  async size(key: string) {
    try {
      return (await head(key, this.opts)).size;
    } catch (e) {
      if (e instanceof BlobNotFoundError) return null;
      throw e;
    }
  }

  async read(key: string) {
    const r = await get(key, { ...this.opts, access: "private", useCache: false });
    if (!r || r.statusCode !== 200 || !r.stream) throw new Error("Datei nicht im Speicher gefunden.");
    return new Uint8Array(await new Response(r.stream).arrayBuffer());
  }

  async delete(key: string) {
    await del(key, this.opts);
  }

  async downloadUrl(key: string, { inline }: { filename: string; contentType: string; inline: boolean }) {
    const validUntil = Date.now() + DOWNLOAD_MINUTES * 60_000;
    const signed = await issueSignedToken({ ...this.opts, pathname: key, operations: ["get"], validUntil });
    const { presignedUrl } = await presignUrl(signed, { operation: "get", pathname: key, access: "private", validUntil });
    return inline ? presignedUrl : getDownloadUrl(presignedUrl);
  }
}
