import { getPayloadFromClientToken } from "@vercel/blob/client";
import { afterEach, describe, expect, it } from "vitest";
import { BlobStorage } from "@/lib/storage/blob";
import { driverName, storageStatus } from "@/lib/storage";
import { databaseAuthToken, databaseUrl } from "@/lib/db/client";

// Offline-Prüfung: das Client-Token wird lokal signiert. Ein echter Upload zu Vercel Blob ist hier nicht getestet.
const FAKE = "vercel_blob_rw_teststore123_geheimnisgeheimnis";

const saved = { ...process.env };
afterEach(() => {
  for (const k of ["STORAGE_DRIVER", "R2_BUCKET", "BLOB_READ_WRITE_TOKEN", "VERCEL", "BLOB_STORE_ID", "DATABASE_URL", "TURSO_DATABASE_URL", "DATABASE_AUTH_TOKEN", "TURSO_AUTH_TOKEN", "STORAGE_TURSO_DATABASE_URL", "STORAGE_TURSO_AUTH_TOKEN"]) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
});

describe("Vercel-Blob-Adapter", () => {
  it("Upload-Token: nur genau dieser Pfad, Typ und diese Größe, kurz gültig, privat", async () => {
    const t = await new BlobStorage(FAKE).uploadTarget({ documentId: "abc", key: "documents/abc/Skript.pdf", contentType: "application/pdf", size: 1234 });
    expect(t.kind).toBe("vercel-blob");
    if (t.kind !== "vercel-blob") return;
    expect(t.pathname).toBe("documents/abc/Skript.pdf");
    expect(t.clientToken).toMatch(/^vercel_blob_client_teststore123_/);
    const p = getPayloadFromClientToken(t.clientToken);
    expect(p.pathname).toBe("documents/abc/Skript.pdf");
    expect(p.allowedContentTypes).toEqual(["application/pdf"]);
    expect(p.maximumSizeInBytes).toBe(1234);
    expect(p.addRandomSuffix).toBe(false);
    expect(p.allowOverwrite).toBe(false);
    const minutes = (p.validUntil - Date.now()) / 60_000;
    expect(minutes).toBeGreaterThan(14);
    expect(minutes).toBeLessThanOrEqual(15);
    // Das geheime Lese-/Schreib-Token steckt nicht im Client-Token.
    expect(t.clientToken).not.toContain("geheimnis");
  });
});

describe("Vercel Blob über OIDC (so legt Vercel neue Stores an)", () => {
  it("ohne Lese-/Schreib-Token: Upload-Adresse kommt von der eigenen Route mit Login-Prüfung", async () => {
    const t = await new BlobStorage().uploadTarget({ documentId: "abc", key: "documents/abc/Skript.pdf", contentType: "application/pdf", size: 1234 });
    expect(t).toEqual({ kind: "vercel-blob-presigned", pathname: "documents/abc/Skript.pdf", handleUploadUrl: "/api/dokumente/abc/blob-upload", contentType: "application/pdf" });
  });

  it("BLOB_STORE_ID allein reicht für die automatische Wahl", () => {
    delete process.env.STORAGE_DRIVER;
    delete process.env.R2_BUCKET;
    delete process.env.BLOB_READ_WRITE_TOKEN;
    process.env.BLOB_STORE_ID = "store_test123";
    expect(driverName()).toBe("blob");
    expect(storageStatus()).toMatchObject({ ready: true, label: "Vercel Blob (privat)" });
  });
});

describe("Speicherwahl und Datenbank-Variablen", () => {
  it("Blob wird automatisch gewählt, wenn Vercel das Token setzt", () => {
    delete process.env.STORAGE_DRIVER;
    delete process.env.R2_BUCKET;
    process.env.BLOB_READ_WRITE_TOKEN = FAKE;
    expect(driverName()).toBe("blob");
    expect(storageStatus()).toMatchObject({ ready: true, label: "Vercel Blob (privat)" });
  });

  it("STORAGE_DRIVER=blob ohne Token → klarer Hinweis statt Scheinbetrieb", () => {
    process.env.STORAGE_DRIVER = "blob";
    delete process.env.BLOB_READ_WRITE_TOKEN;
    delete process.env.BLOB_STORE_ID;
    const s = storageStatus();
    expect(s.ready).toBe(false);
    if (!s.ready) expect(s.problem).toContain("BLOB_READ_WRITE_TOKEN");
  });

  it("R2 bleibt möglich und hat Vorrang, wenn ein Bucket gesetzt ist", () => {
    delete process.env.STORAGE_DRIVER;
    process.env.R2_BUCKET = "my-brain";
    process.env.BLOB_READ_WRITE_TOKEN = FAKE;
    expect(driverName()).toBe("r2");
  });

  it("Lokal in der Cloud wird abgelehnt", () => {
    delete process.env.STORAGE_DRIVER;
    delete process.env.R2_BUCKET;
    delete process.env.BLOB_READ_WRITE_TOKEN;
    delete process.env.BLOB_STORE_ID;
    process.env.VERCEL = "1";
    expect(storageStatus().ready).toBe(false);
  });

  it("Turso-Variablen der Vercel-Integration werden erkannt", () => {
    delete process.env.DATABASE_URL;
    delete process.env.DATABASE_AUTH_TOKEN;
    process.env.TURSO_DATABASE_URL = "libsql://my-brain-test.turso.io";
    process.env.TURSO_AUTH_TOKEN = "tok";
    expect(databaseUrl()).toBe("libsql://my-brain-test.turso.io");
    expect(databaseAuthToken()).toBe("tok");
    process.env.DATABASE_URL = "file:x.db";
    expect(databaseUrl()).toBe("file:x.db");
  });

  it("Turso-Variablen mit Präfix der Vercel-Integration werden auch erkannt", () => {
    for (const k of ["DATABASE_URL", "DATABASE_AUTH_TOKEN", "TURSO_DATABASE_URL", "TURSO_AUTH_TOKEN"]) delete process.env[k];
    process.env.STORAGE_TURSO_DATABASE_URL = "libsql://db-prefixed.turso.io";
    process.env.STORAGE_TURSO_AUTH_TOKEN = "tok2";
    expect(databaseUrl()).toBe("libsql://db-prefixed.turso.io");
    expect(databaseAuthToken()).toBe("tok2");
  });
});
