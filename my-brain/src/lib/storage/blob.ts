import { BlobNotFoundError, del, get, getDownloadUrl, head, issueSignedToken, presignUrl } from "@vercel/blob";
import { generateClientTokenFromReadWriteToken } from "@vercel/blob/client";
import type { FileStorage, UploadTarget } from "./types";

const UPLOAD_MINUTES = 15;
const DOWNLOAD_MINUTES = 5;

/**
 * Vercel Blob mit privatem Zugriff: Dateien sind nie öffentlich erreichbar.
 * - Upload: der Browser bekommt ein Client-Token, das nur genau diesen Pfad, Typ und diese Größe erlaubt.
 * - Download: die App prüft den Login und leitet auf eine signierte URL um, die nach 5 Minuten verfällt.
 */
export class BlobStorage implements FileStorage {
  readonly driver = "blob" as const;
  constructor(private readonly token: string) {}

  async uploadTarget({ key, contentType, size }: { key: string; contentType: string; size: number }): Promise<UploadTarget> {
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

  async size(key: string) {
    try {
      return (await head(key, { token: this.token })).size;
    } catch (e) {
      if (e instanceof BlobNotFoundError) return null;
      throw e;
    }
  }

  async read(key: string) {
    const r = await get(key, { access: "private", token: this.token, useCache: false });
    if (!r || r.statusCode !== 200 || !r.stream) throw new Error("Datei nicht im Speicher gefunden.");
    return new Uint8Array(await new Response(r.stream).arrayBuffer());
  }

  async delete(key: string) {
    await del(key, { token: this.token });
  }

  async downloadUrl(key: string, { inline }: { filename: string; contentType: string; inline: boolean }) {
    const validUntil = Date.now() + DOWNLOAD_MINUTES * 60_000;
    const signed = await issueSignedToken({ token: this.token, pathname: key, operations: ["get"], validUntil });
    const { presignedUrl } = await presignUrl(signed, { operation: "get", pathname: key, access: "private", validUntil });
    return inline ? presignedUrl : getDownloadUrl(presignedUrl);
  }
}
