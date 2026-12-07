import { unzipSync, strFromU8 } from "fflate";
import type { DocumentKind } from "../documents-catalog";

/** Ergebnis der Textextraktion. Seiten = PDF-Seiten bzw. Folien; Word/Text = ein Abschnitt. */
export type Extraction =
  | { status: "extracted"; pages: { page: number; text: string }[]; pageCount: number | null; note: string }
  | { status: "no_text" | "not_supported"; pages: []; pageCount: number | null; note: string };

const MAX_PDF_PAGES = 600;
const MIN_CHARS = 20;

/** Prüft die ersten Bytes, damit z. B. eine umbenannte Datei nicht als PDF durchgeht. */
export function matchesSignature(kind: DocumentKind, bytes: Uint8Array, ext: string): boolean {
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  switch (kind) {
    case "pdf":
      // %PDF kann nach einigen Bytes Vorspann kommen.
      return strFromU8(bytes.subarray(0, 1024), true).includes("%PDF-");
    case "presentation":
    case "word":
      return starts(0x50, 0x4b, 0x03, 0x04); // ZIP
    case "text":
      return !bytes.subarray(0, 8000).includes(0); // keine Binärdaten
    case "image":
      if (ext === "png") return starts(0x89, 0x50, 0x4e, 0x47);
      if (ext === "jpg" || ext === "jpeg") return starts(0xff, 0xd8, 0xff);
      if (ext === "gif") return starts(0x47, 0x49, 0x46);
      if (ext === "webp") return starts(0x52, 0x49, 0x46, 0x46) && strFromU8(bytes.subarray(8, 12)) === "WEBP";
      if (ext === "heic" || ext === "heif") return strFromU8(bytes.subarray(4, 8)) === "ftyp";
      return false;
  }
}

const tidy = (s: string) =>
  s.replace(/\r\n?/g, "\n").replace(/[ \t ]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim();

function result(pages: { page: number; text: string }[], pageCount: number | null, emptyNote: string): Extraction {
  const kept = pages.map((p) => ({ page: p.page, text: tidy(p.text) })).filter((p) => p.text.length > 0);
  const chars = kept.reduce((n, p) => n + p.text.length, 0);
  if (chars < MIN_CHARS) return { status: "no_text", pages: [], pageCount, note: emptyNote };
  return { status: "extracted", pages: kept, pageCount, note: "" };
}

async function extractPdf(bytes: Uint8Array): Promise<Extraction> {
  const { getDocumentProxy, extractText } = await import("unpdf");
  const pdf = await getDocumentProxy(bytes, { maxImageSize: 16_777_216 });
  try {
    const total = pdf.numPages;
    const pages = Array.from({ length: Math.min(total, MAX_PDF_PAGES) }, (_, i) => i + 1);
    const { text } = await extractText(pdf, { mergePages: false, pages });
    const res = result(text.map((t, i) => ({ page: i + 1, text: t })), total, "Kein Text gefunden – vermutlich ein Scan oder Foto. Texterkennung (OCR) ist nicht aktiv.");
    if (total > MAX_PDF_PAGES && res.status === "extracted") res.note = `Nur die ersten ${MAX_PDF_PAGES} von ${total} Seiten wurden ausgelesen.`;
    return res;
  } finally {
    await pdf.loadingTask.destroy();
  }
}

const XML_ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decodeXml = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) =>
    e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : XML_ENTITIES[e] ?? m,
  );

/** Text einer Folie: Absätze (<a:p>) mit ihren Textläufen (<a:t>). */
function slideText(xml: string): string {
  return xml
    .split(/<\/a:p>/)
    .map((para) => [...para.matchAll(/<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t>/g)].map((m) => decodeXml(m[1]!)).join(""))
    .filter((t) => t.trim())
    .join("\n");
}

function extractPptx(bytes: Uint8Array): Extraction {
  const files = unzipSync(bytes, { filter: (f) => /^ppt\/(slides|notesSlides)\/\w+\.xml$/.test(f.name) });
  const num = (name: string) => Number(/(\d+)\.xml$/.exec(name)?.[1] ?? 0);
  const slides = Object.keys(files).filter((n) => n.startsWith("ppt/slides/")).sort((a, b) => num(a) - num(b));
  const pages = slides.map((name) => {
    const n = num(name);
    let text = slideText(strFromU8(files[name]!));
    const notes = files[`ppt/notesSlides/notesSlide${n}.xml`];
    if (notes) {
      // Notizseiten enthalten auch die Foliennummer als Platzhalter – nur echte Sätze übernehmen.
      const nt = slideText(strFromU8(notes)).split("\n").filter((l) => l.trim() && !/^\d+$/.test(l.trim())).join("\n");
      if (nt) text += `\n\nNotizen: ${nt}`;
    }
    return { page: n, text };
  });
  return result(pages, slides.length, "Die Präsentation enthält keinen lesbaren Text (nur Bilder?).");
}

async function extractDocx(bytes: Uint8Array): Promise<Extraction> {
  const mammoth = await import("mammoth");
  const { value } = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
  return result([{ page: 1, text: value }], null, "Das Dokument enthält keinen Text.");
}

function extractPlain(bytes: Uint8Array): Extraction {
  let text = new TextDecoder("utf-8").decode(bytes);
  if (text.includes("�")) text = new TextDecoder("windows-1252").decode(bytes); // ältere Windows-Dateien
  return result([{ page: 1, text: text.replace(/^﻿/, "") }], null, "Die Datei ist leer.");
}

export async function extractText(kind: DocumentKind, bytes: Uint8Array): Promise<Extraction> {
  switch (kind) {
    case "pdf":
      return extractPdf(bytes);
    case "presentation":
      return extractPptx(bytes);
    case "word":
      return extractDocx(bytes);
    case "text":
      return extractPlain(bytes);
    case "image":
      return { status: "not_supported", pages: [], pageCount: null, note: "Bild gespeichert. Texterkennung für Bilder ist nicht aktiv." };
  }
}
