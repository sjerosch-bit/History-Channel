/** Erlaubte Dateitypen – auf Client und Server identisch geprüft. */

export type DocumentKind = "pdf" | "presentation" | "word" | "text" | "image";

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB je Datei

export const KIND_LABELS: Record<DocumentKind, string> = {
  pdf: "PDF",
  presentation: "Präsentation",
  word: "Word-Dokument",
  text: "Textdatei",
  image: "Bild",
};

export const KIND_ICONS: Record<DocumentKind, string> = {
  pdf: "file",
  presentation: "presentation",
  word: "file-text",
  text: "file-text",
  image: "image",
};

const BY_EXTENSION: Record<string, { kind: DocumentKind; mime: string }> = {
  pdf: { kind: "pdf", mime: "application/pdf" },
  pptx: { kind: "presentation", mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation" },
  docx: { kind: "word", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
  txt: { kind: "text", mime: "text/plain" },
  md: { kind: "text", mime: "text/markdown" },
  jpg: { kind: "image", mime: "image/jpeg" },
  jpeg: { kind: "image", mime: "image/jpeg" },
  png: { kind: "image", mime: "image/png" },
  webp: { kind: "image", mime: "image/webp" },
  gif: { kind: "image", mime: "image/gif" },
  heic: { kind: "image", mime: "image/heic" },
  heif: { kind: "image", mime: "image/heif" },
};

/** Hinweise für häufige, (noch) nicht unterstützte Formate – v. a. vom iPad. */
const HINTS: Record<string, string> = {
  key: "Keynote-Dateien bitte in Keynote über „Teilen → Exportieren → PDF“ als PDF speichern.",
  pages: "Pages-Dateien bitte über „Exportieren → PDF“ oder „Word“ speichern.",
  numbers: "Numbers-Dateien werden nicht unterstützt – bitte als PDF exportieren.",
  doc: "Alte .doc-Dateien bitte als .docx oder PDF speichern.",
  ppt: "Alte .ppt-Dateien bitte als .pptx oder PDF speichern.",
  odt: "Bitte als .docx oder PDF speichern.",
  odp: "Bitte als .pptx oder PDF speichern.",
};

export const ACCEPT_ATTRIBUTE = Object.keys(BY_EXTENSION).map((e) => `.${e}`).join(",");

export function extensionOf(name: string): string {
  const m = /\.([a-z0-9]+)$/i.exec(name.trim());
  return m ? m[1]!.toLowerCase() : "";
}

export type FileCheck = { ok: true; kind: DocumentKind; mime: string } | { ok: false; error: string };

export function checkFile(name: string, size: number): FileCheck {
  const ext = extensionOf(name);
  const known = BY_EXTENSION[ext];
  if (!known) {
    return { ok: false, error: HINTS[ext] ?? `Dateityp ${ext ? `„.${ext}“` : "ohne Endung"} wird nicht unterstützt. Erlaubt: PDF, PPTX, DOCX, TXT, MD und Bilder.` };
  }
  if (size <= 0) return { ok: false, error: "Die Datei ist leer." };
  if (size > MAX_UPLOAD_BYTES) return { ok: false, error: `Die Datei ist größer als ${MAX_UPLOAD_BYTES / 1024 / 1024} MB.` };
  return { ok: true, ...known };
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(2).replace(".", ",")} GB`;
}

/** Dateiname ohne Endung als Standardtitel. */
export function titleFromFilename(name: string): string {
  return name.replace(/\.[a-z0-9]+$/i, "").replace(/[_]+/g, " ").trim().slice(0, 120) || "Dokument";
}
