import { Readable } from "node:stream";
import { isLoggedIn } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { getDocument } from "@/lib/repositories/documents";
import { storageFor } from "@/lib/storage";
import type { LocalStorage } from "@/lib/storage/local";
import { contentDisposition } from "@/lib/storage/r2";

export const dynamic = "force-dynamic";

/** Datei ansehen (?download=1 zum Herunterladen). Nur mit Login. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isLoggedIn())) return new Response("Nicht angemeldet.", { status: 401 });
  const { id } = await params;
  const doc = await getDocument(await getDb(), id);
  if (!doc || doc.status !== "ready") return new Response("Nicht gefunden.", { status: 404 });
  const inline = new URL(request.url).searchParams.get("download") !== "1";
  const storage = storageFor(doc.storageDriver);

  const signed = await storage.downloadUrl(doc.storageKey, { filename: doc.originalName, contentType: doc.mimeType, inline });
  if (signed) return Response.redirect(signed, 302);

  const local = storage as LocalStorage;
  const size = await local.size(doc.storageKey);
  if (size === null) return new Response("Datei fehlt im Speicher.", { status: 410 });
  return new Response(Readable.toWeb(local.stream(doc.storageKey)) as ReadableStream, {
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Length": String(size),
      "Content-Disposition": contentDisposition(doc.originalName, inline),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
