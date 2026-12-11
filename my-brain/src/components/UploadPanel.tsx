"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { cancelUploadAction, finalizeUploadAction, prepareUploadAction } from "@/lib/actions/documents";
import type { UploadTarget } from "@/lib/storage/types";
import { ACCEPT_ATTRIBUTE, checkFile, formatBytes, MAX_UPLOAD_BYTES } from "@/lib/documents-catalog";
import { Icon } from "./Icon";

type Item = {
  id: number;
  name: string;
  size: number;
  state: "waiting" | "uploading" | "processing" | "done" | "error";
  progress: number;
  message?: string;
};

const TEXT_MESSAGES: Record<string, string> = {
  extracted: "Fertig – Text erkannt",
  no_text: "Gespeichert – kein Text erkannt",
  not_supported: "Gespeichert – Bild (ohne Texterkennung)",
};

/** Lädt die Datei zum Speicher, den der Server vorgegeben hat. */
async function send(target: UploadTarget, file: File, onProgress: (p: number) => void): Promise<void> {
  if (target.kind === "put") return putXhr(target.url, file, target.headers, onProgress);
  // Vercel Blob (privat): Bibliothek erst bei Bedarf laden.
  const { put, uploadPresigned } = await import("@vercel/blob/client");
  try {
    if (target.kind === "vercel-blob-presigned") {
      await uploadPresigned(target.pathname, file, {
        access: "private",
        handleUploadUrl: target.handleUploadUrl,
        contentType: target.contentType,
        onUploadProgress: (e) => onProgress(e.percentage / 100),
      });
      return;
    }
    await put(target.pathname, file, {
      access: "private",
      token: target.clientToken,
      contentType: target.contentType,
      multipart: file.size > 8 * 1024 * 1024,
      onUploadProgress: (e) => onProgress(e.percentage / 100),
    });
  } catch (e) {
    throw new Error(`Speicher meldet einen Fehler: ${(e as Error).message}`);
  }
}

/** PUT mit Fortschrittsanzeige (fetch kann keinen Upload-Fortschritt melden). */
function putXhr(url: string, file: File, headers: Record<string, string>, onProgress: (p: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Speicher antwortet mit ${xhr.status}`)));
    xhr.onerror = () => reject(new Error("Netzwerkfehler beim Hochladen"));
    xhr.send(file);
  });
}

export function UploadPanel({
  subjectId,
  topics,
  storageProblem,
}: {
  subjectId: string;
  topics: { id: string; title: string }[];
  storageProblem?: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [topicId, setTopicId] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [dragging, setDragging] = useState(false);
  const busy = items.some((i) => i.state === "uploading" || i.state === "processing" || i.state === "waiting");
  const update = (id: number, patch: Partial<Item>) => setItems((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  async function uploadOne(item: Item, file: File) {
    const check = checkFile(file.name, file.size);
    if (!check.ok) return update(item.id, { state: "error", message: check.error });
    update(item.id, { state: "uploading" });
    const prep = await prepareUploadAction({ subjectId, topicId: topicId || null, name: file.name, size: file.size });
    if (!prep.ok) return update(item.id, { state: "error", message: prep.error });
    try {
      await send(prep.target, file, (p) => update(item.id, { progress: p }));
    } catch (e) {
      await cancelUploadAction(prep.documentId);
      return update(item.id, { state: "error", message: (e as Error).message });
    }
    update(item.id, { state: "processing", progress: 1 });
    const fin = await finalizeUploadAction(prep.documentId);
    if (!fin.ok) return update(item.id, { state: "error", message: fin.error });
    update(item.id, { state: "done", message: TEXT_MESSAGES[fin.textStatus] ?? "Fertig" });
  }

  async function handleFiles(list: FileList | null) {
    if (!list?.length) return;
    const files = [...list];
    const base = Date.now();
    const fresh: Item[] = files.map((f, i) => ({ id: base + i, name: f.name, size: f.size, state: "waiting", progress: 0 }));
    setItems((prev) => [...fresh, ...prev.filter((p) => p.state !== "done")]);
    // Nacheinander hochladen: schont mobile Verbindungen und den Speicher.
    for (let i = 0; i < files.length; i++) {
      try {
        await uploadOne(fresh[i]!, files[i]!);
      } catch {
        update(fresh[i]!.id, { state: "error", message: "Unerwarteter Fehler – bitte erneut versuchen." });
      }
    }
    if (inputRef.current) inputRef.current.value = "";
    router.refresh();
  }

  if (storageProblem) {
    return (
      <div className="notice notice--warn" role="alert">
        <strong>Upload nicht möglich.</strong>
        <p>{storageProblem}</p>
      </div>
    );
  }

  return (
    <div className="upload">
      <div className="upload__controls">
        <label className="field">
          <span className="field__label">Thema (optional)</span>
          <select value={topicId} onChange={(e) => setTopicId(e.target.value)} name="uploadTopic" disabled={busy}>
            <option value="">Ohne Thema</option>
            {topics.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
        </label>
      </div>
      <label
        className={`dropzone${dragging ? " dropzone--active" : ""}${busy ? " dropzone--busy" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); if (!busy) handleFiles(e.dataTransfer.files); }}
      >
        <input ref={inputRef} type="file" multiple accept={ACCEPT_ATTRIBUTE} disabled={busy} onChange={(e) => handleFiles(e.target.files)} aria-label="Dateien auswählen" />
        <Icon name="upload" size={26} />
        <span className="dropzone__title">{busy ? "Wird hochgeladen …" : "Dateien auswählen oder hierher ziehen"}</span>
        <span className="small muted">PDF, PPTX, DOCX, TXT, MD, Bilder · max. {MAX_UPLOAD_BYTES / 1024 / 1024} MB je Datei</span>
      </label>
      {items.length > 0 && (
        <ul className="upload__list" aria-live="polite">
          {items.map((i) => (
            <li key={i.id} className={`upload__item upload__item--${i.state}`}>
              <div className="upload__row">
                <span className="truncate">{i.name}</span>
                <span className="small muted">{formatBytes(i.size)}</span>
              </div>
              {(i.state === "uploading" || i.state === "processing") && (
                <div className="progress"><div className="progress__bar" style={{ width: `${Math.round(i.progress * 100)}%` }} /></div>
              )}
              <span className="small upload__status">
                {i.state === "waiting" && "Wartet …"}
                {i.state === "uploading" && `Hochladen … ${Math.round(i.progress * 100)} %`}
                {i.state === "processing" && "Text wird ausgelesen …"}
                {(i.state === "done" || i.state === "error") && i.message}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
