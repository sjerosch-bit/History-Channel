import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { checkFile, extensionOf, formatBytes, titleFromFilename, MAX_UPLOAD_BYTES } from "@/lib/documents-catalog";
import { extractText, matchesSignature } from "@/lib/extract";
import * as D from "@/lib/repositories/documents";
import * as S from "@/lib/repositories/subjects";
import * as T from "@/lib/repositories/topics";
import { NotFoundError } from "@/lib/repositories/util";
import { contentDisposition } from "@/lib/storage/r2";
import { subj, testDb, topic } from "./helpers";

const fx = (n: string) => new Uint8Array(readFileSync(path.join(__dirname, "../fixtures", n)));

describe("Dateiprüfung", () => {
  it("erlaubte Typen und Hinweise für iPad-Formate", () => {
    expect(checkFile("Skript.PDF", 10)).toMatchObject({ ok: true, kind: "pdf" });
    expect(checkFile("folien.pptx", 10)).toMatchObject({ ok: true, kind: "presentation" });
    expect(checkFile("IMG_0001.HEIC", 10)).toMatchObject({ ok: true, kind: "image" });
    const key = checkFile("Vortrag.key", 10);
    expect(key.ok === false && key.error).toContain("Keynote");
    expect(checkFile("a.exe", 10).ok).toBe(false);
    expect(checkFile("a.pdf", 0).ok).toBe(false);
    expect(checkFile("a.pdf", MAX_UPLOAD_BYTES + 1).ok).toBe(false);
  });
  it("Hilfsfunktionen", () => {
    expect(extensionOf("a.b.Docx")).toBe("docx");
    expect(titleFromFilename("Arbeitsblatt_Kubakrise.pdf")).toBe("Arbeitsblatt Kubakrise");
    expect(formatBytes(1536)).toBe("2 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5,0 MB");
    expect(contentDisposition("Übung 1.pdf", true)).toBe(`inline; filename="_bung 1.pdf"; filename*=UTF-8''%C3%9Cbung%201.pdf`);
  });
  it("Signaturprüfung erkennt umbenannte Dateien", () => {
    expect(matchesSignature("pdf", fx("weimarer-republik.pdf"), "pdf")).toBe(true);
    expect(matchesSignature("pdf", fx("gefaelscht.pdf"), "pdf")).toBe(false);
    expect(matchesSignature("word", fx("industrialisierung.docx"), "docx")).toBe(true);
    expect(matchesSignature("image", fx("tafelbild.jpg"), "jpg")).toBe(true);
    expect(matchesSignature("image", fx("tafelbild.jpg"), "png")).toBe(false);
  });
});

describe("Textextraktion", () => {
  it("PDF: Text je Seite", async () => {
    const ex = await extractText("pdf", fx("weimarer-republik.pdf"));
    expect(ex.status).toBe("extracted");
    expect(ex.pageCount).toBe(2);
    expect(ex.pages[0]!.text).toContain("Artikel 48");
    expect(ex.pages[1]).toMatchObject({ page: 2 });
    expect(ex.pages[1]!.text).toContain("Stresemann");
  });
  it("Gescanntes PDF → kein Text, ehrlicher Hinweis", async () => {
    const ex = await extractText("pdf", fx("scan.pdf"));
    expect(ex.status).toBe("no_text");
    expect(ex.note).toContain("Scan");
  });
  it("PPTX: Folien in Reihenfolge, inkl. Notizen", async () => {
    const ex = await extractText("presentation", fx("kalter-krieg.pptx"));
    expect(ex.status).toBe("extracted");
    expect(ex.pageCount).toBe(3);
    expect(ex.pages.map((p) => p.text.split("\n")[0])).toEqual(["Kalter Krieg", "Kubakrise", "Mauerfall"]);
    expect(ex.pages[0]!.text).toContain("Notizen: Truman-Doktrin");
  });
  it("DOCX und Markdown", async () => {
    const w = await extractText("word", fx("industrialisierung.docx"));
    expect(w.status).toBe("extracted");
    expect(w.pages[0]!.text).toContain("James Watt");
    const m = await extractText("text", fx("notizen.md"));
    expect(m.pages[0]!.text).toContain("Märzrevolution");
  });
  it("Windows-1252-Text wird korrekt gelesen", async () => {
    const latin1 = new Uint8Array([...Buffer.from("Gr", "latin1"), 0xfc, ...Buffer.from("ne Energie und Ma", "latin1"), 0xdf, ...Buffer.from("nahmen", "latin1")]);
    const ex = await extractText("text", latin1);
    expect(ex.pages[0]!.text).toBe("Grüne Energie und Maßnahmen");
  });
  it("Bilder: gespeichert, aber keine Texterkennung", async () => {
    const ex = await extractText("image", fx("tafelbild.jpg"));
    expect(ex.status).toBe("not_supported");
  });
});

describe("Dokument-Repository", () => {
  async function setup() {
    const db = await testDb();
    const s = await S.createSubject(db, subj({ name: "Geschichte" }));
    const t = await T.createTopic(db, s.id, topic({ title: "Weimar" }));
    const base = { subjectId: s.id, topicId: t.id, title: "Skript", originalName: "Skript Weimar.pdf", mimeType: "application/pdf", kind: "pdf" as const, sizeBytes: 100, storageDriver: "local" as const };
    return { db, s, t, base };
  }

  it("Upload-Lebenszyklus: pending → ready, Seiten gespeichert", async () => {
    const { db, base } = await setup();
    const d = await D.createPendingDocument(db, base);
    expect(d.storageKey).toBe(`documents/${d.id}/Skript_Weimar.pdf`);
    expect(await D.listDocumentsForSubject(db, base.subjectId)).toHaveLength(0); // noch nicht fertig
    await D.completeDocument(db, d.id, { status: "extracted", pages: [{ page: 1, text: "Artikel 48" }, { page: 2, text: "Stresemann" }], pageCount: 2, note: "" });
    const list = await D.listDocumentsForSubject(db, base.subjectId);
    expect(list[0]).toMatchObject({ status: "ready", textStatus: "extracted", pageCount: 2, charCount: 20, topicTitle: "Weimar" });
    expect((await D.getPages(db, d.id)).map((p) => p.page)).toEqual([1, 2]);
    expect(await D.documentStats(db)).toEqual({ count: 1, bytes: 100, withText: 1 });
  });

  it("Speicherschlüssel ist gegen Pfad-Tricks abgesichert", () => {
    expect(D.storageKeyFor("abc", "../../etc/passwd")).toBe("documents/abc/etc_passwd");
  });

  it("Thema muss zum Fach gehören", async () => {
    const { db, base } = await setup();
    const other = await S.createSubject(db, subj({ name: "Mathe" }));
    await expect(D.createPendingDocument(db, { ...base, subjectId: other.id })).rejects.toBeInstanceOf(NotFoundError);
    const d = await D.createPendingDocument(db, base);
    await expect(D.updateDocumentMeta(db, d.id, { title: "X", subjectId: other.id, topicId: base.topicId })).rejects.toBeInstanceOf(NotFoundError);
    await D.updateDocumentMeta(db, d.id, { title: "Verschoben", subjectId: other.id, topicId: null });
    expect(await D.getDocument(db, d.id)).toMatchObject({ title: "Verschoben", subjectId: other.id, topicId: null });
  });

  it("Suche in Titel und Text mit Ausschnitt und Seitenzahl", async () => {
    const { db, base } = await setup();
    const d = await D.createPendingDocument(db, base);
    await D.completeDocument(db, d.id, { status: "extracted", pages: [{ page: 1, text: "Einleitung" }, { page: 2, text: "Gustav Stresemann wurde Außenminister." }], pageCount: 2, note: "" });
    const hits = await D.searchDocuments(db, { query: "stresemann" });
    expect(hits).toHaveLength(1);
    expect(hits[0]).toMatchObject({ matchPage: 2 });
    expect(hits[0]!.snippet).toContain("Stresemann");
    expect(await D.searchDocuments(db, { query: "100%" })).toHaveLength(0); // Platzhalterzeichen werden maskiert
    expect(await D.searchDocuments(db, { query: "Skript" })).toHaveLength(1);
  });

  it("Thema löschen behält Dokumente, Fach löschen entfernt sie", async () => {
    const { db, base, t, s } = await setup();
    const d = await D.createPendingDocument(db, base);
    await D.completeDocument(db, d.id, { status: "extracted", pages: [{ page: 1, text: "x".repeat(30) }], pageCount: 1, note: "" });
    await T.deleteTopic(db, t.id);
    expect((await D.getDocument(db, d.id))?.topicId).toBeNull();
    const files = await D.deleteDocumentRows(db, await D.documentIdsForSubject(db, s.id));
    expect(files).toEqual([{ driver: "local", key: d.storageKey }]);
    await S.deleteSubject(db, s.id);
    const left = await db.execute("SELECT (SELECT COUNT(*) FROM documents) + (SELECT COUNT(*) FROM document_pages) AS n");
    expect(Number(left.rows[0]!.n)).toBe(0);
  });

  it("abgebrochene Uploads werden als veraltet erkannt", async () => {
    const { db, base } = await setup();
    const d = await D.createPendingDocument(db, base);
    expect(await D.staleUploadIds(db, 60_000)).toEqual([]);
    expect(await D.staleUploadIds(db, -1)).toEqual([d.id]);
  });
});
