import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { FileStorage } from "./types";

export type R2Config = { endpoint: string; accessKeyId: string; secretAccessKey: string; bucket: string };

/** Cloudflare R2 über die S3-kompatible API. Uploads gehen per signierter URL direkt vom Browser zu R2. */
export class R2Storage implements FileStorage {
  readonly driver = "r2" as const;
  private readonly client: S3Client;

  constructor(private readonly cfg: R2Config) {
    this.client = new S3Client({
      region: "auto",
      endpoint: cfg.endpoint,
      forcePathStyle: true,
      credentials: { accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey },
      // Keine automatischen Prüfsummen in signierten URLs – Browser-Uploads zu R2 schlagen sonst fehl.
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    });
  }

  async uploadTarget({ key, contentType, size }: { key: string; contentType: string; size: number }) {
    const url = await getSignedUrl(
      this.client,
      new PutObjectCommand({ Bucket: this.cfg.bucket, Key: key, ContentType: contentType, ContentLength: size }),
      // Content-Type mitsignieren: R2 akzeptiert dann nur genau diesen Typ.
      { expiresIn: 15 * 60, signableHeaders: new Set(["content-type"]) },
    );
    return { kind: "put" as const, url, headers: { "Content-Type": contentType } };
  }

  async size(key: string) {
    try {
      const r = await this.client.send(new HeadObjectCommand({ Bucket: this.cfg.bucket, Key: key }));
      return r.ContentLength ?? null;
    } catch (e) {
      const status = (e as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
      if (status === 404) return null;
      throw e;
    }
  }

  async read(key: string) {
    const r = await this.client.send(new GetObjectCommand({ Bucket: this.cfg.bucket, Key: key }));
    if (!r.Body) throw new Error("Datei ohne Inhalt.");
    return r.Body.transformToByteArray();
  }

  async delete(key: string) {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.cfg.bucket, Key: key }));
  }

  async downloadUrl(key: string, { filename, contentType, inline }: { filename: string; contentType: string; inline: boolean }) {
    return getSignedUrl(
      this.client,
      new GetObjectCommand({
        Bucket: this.cfg.bucket,
        Key: key,
        ResponseContentType: contentType,
        ResponseContentDisposition: contentDisposition(filename, inline),
      }),
      { expiresIn: 5 * 60 },
    );
  }
}

/** RFC 6266: ASCII-Ersatz + UTF-8-Variante für Umlaute. */
export function contentDisposition(filename: string, inline: boolean): string {
  const ascii = filename.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  return `${inline ? "inline" : "attachment"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}
