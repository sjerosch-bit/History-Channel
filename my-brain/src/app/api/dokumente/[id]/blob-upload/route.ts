import { handleUploadPresigned, type HandleUploadPresignedBody } from "@vercel/blob/client";
import { isLoggedIn } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { getDocument } from "@/lib/repositories/documents";
import { storageFor } from "@/lib/storage";
import type { BlobStorage } from "@/lib/storage/blob";

export const dynamic = "force-dynamic";

/**
 * Signierte Upload-Adresse für Vercel Blob (OIDC-Weg). Nur mit Login und nur für ein
 * offenes Dokument; erlaubt genau dessen Pfad, Dateityp und Größe.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isLoggedIn())) return Response.json({ error: "Nicht angemeldet." }, { status: 401 });
  const { id } = await params;
  const doc = await getDocument(await getDb(), id);
  if (!doc || doc.status !== "uploading" || doc.storageDriver !== "blob") return Response.json({ error: "Kein offener Upload." }, { status: 404 });
  const body = (await request.json()) as HandleUploadPresignedBody;
  if (body.type !== "blob.generate-presigned-url") return Response.json({ error: "Nicht unterstützt." }, { status: 400 });
  try {
    const result = await handleUploadPresigned({
      body,
      request,
      getSignedToken: async (pathname, _clientPayload, multipart) => {
        if (pathname !== doc.storageKey || multipart) throw new Error("Upload passt nicht zum Dokument.");
        return (storageFor("blob") as BlobStorage).uploadDelegation(doc.storageKey, doc.mimeType, doc.sizeBytes);
      },
    });
    return Response.json(result);
  } catch (e) {
    console.error("Blob-Upload-Adresse fehlgeschlagen:", e);
    return Response.json({ error: "Upload-Adresse konnte nicht erstellt werden." }, { status: 400 });
  }
}
