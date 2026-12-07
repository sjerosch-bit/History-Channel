import { createWriteStream } from "node:fs";
import { rename, rm } from "node:fs/promises";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { isLoggedIn } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { getDocument } from "@/lib/repositories/documents";
import { storageFor } from "@/lib/storage";
import type { LocalStorage } from "@/lib/storage/local";

export const dynamic = "force-dynamic";

/** Upload-Ziel nur für den lokalen Speicher (bei R2 lädt der Browser direkt zu R2 hoch). */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isLoggedIn())) return new Response("Nicht angemeldet.", { status: 401 });
  const { id } = await params;
  const doc = await getDocument(await getDb(), id);
  if (!doc || doc.status !== "uploading" || doc.storageDriver !== "local") return new Response("Kein offener Upload.", { status: 404 });
  if (!request.body) return new Response("Leere Anfrage.", { status: 400 });

  const storage = storageFor("local") as LocalStorage;
  await storage.ensureDir(doc.storageKey);
  const target = storage.pathFor(doc.storageKey);
  const temp = `${target}.part`;
  let received = 0;
  const limit = doc.sizeBytes;
  try {
    await pipeline(
      Readable.fromWeb(request.body as import("node:stream/web").ReadableStream),
      async function* (source) {
        for await (const chunk of source) {
          received += (chunk as Buffer).length;
          if (received > limit) throw new Error("zu groß");
          yield chunk;
        }
      },
      createWriteStream(temp),
    );
  } catch {
    await rm(temp, { force: true });
    return new Response("Upload abgebrochen oder größer als angekündigt.", { status: 400 });
  }
  await rename(temp, target);
  return new Response(null, { status: 204 });
}
