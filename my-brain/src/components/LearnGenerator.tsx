"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import type { AnswerBlock, SourceRef, StreamEvent } from "@/lib/ai/format";
import { formatUsd, type ModelChoice } from "@/lib/ai/models";
import { AnswerView, type AnswerMeta } from "./AnswerView";
import { Icon } from "./Icon";

type Kind = "summary" | "cards" | "quiz";
const KINDS: { value: Kind; label: string; icon: string; hint: string }[] = [
  { value: "summary", label: "Lernzettel", icon: "file", hint: "Zusammenfassung mit Quellen – Seite für Seite belegt" },
  { value: "cards", label: "Karteikarten", icon: "book", hint: "Frage/Antwort-Karten für die Lernkartei" },
  { value: "quiz", label: "Abfrage", icon: "check", hint: "Multiple Choice mit Erklärungen" },
];
const MODELS: { value: ModelChoice; label: string }[] = [
  { value: "auto", label: "Automatisch (Opus)" },
  { value: "opus", label: "Opus – am gründlichsten" },
  { value: "sonnet", label: "Sonnet – günstiger" },
  { value: "haiku", label: "Haiku – am günstigsten" },
];

export function LearnGenerator({
  subjectId, topics, documents, defaultModel, initialScope = "", aiName = "Claude",
}: {
  subjectId: string;
  topics: { id: string; title: string; docs: number }[];
  documents: { id: string; title: string }[];
  defaultModel: ModelChoice;
  initialScope?: string;
  aiName?: string;
}) {
  const router = useRouter();
  const [kind, setKind] = useState<Kind>("summary");
  const [scope, setScope] = useState(initialScope);
  const [count, setCount] = useState(10);
  const [model, setModel] = useState<ModelChoice>(defaultModel);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [live, setLive] = useState<{ blocks: AnswerBlock[]; sources: SourceRef[]; meta: AnswerMeta } | null>(null);
  const [, startTransition] = useTransition();

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError(null); setNotice(null); setLive(null);
    const [type, id] = scope.split(":");
    const body = { kind, subjectId, topicId: type === "t" ? id : undefined, documentId: type === "d" ? id : undefined, count, model };
    try {
      const res = await fetch("/api/lernen", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? `Fehler ${res.status}`);
      if (kind !== "summary") {
        const j = await res.json();
        if (kind === "quiz") { startTransition(() => router.push(`/lernen/abfrage/${j.id}`)); return; }
        setNotice(`${j.count} Karteikarten erstellt (${formatUsd(j.costUsd)}).${j.unverified ? ` Bei ${j.unverified === 1 ? "einer Karte" : `${j.unverified} Karten`} wurde das Zitat nicht wörtlich in der Quelle gefunden – markiert mit „Zitat ungeprüft“.` : ""}${j.truncated ? " Hinweis: Die Unterlagen waren zu lang, es wurde nur der vordere Teil verwendet." : ""}`);
        startTransition(() => router.refresh());
        return;
      }
      const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
      let buf = "";
      let doneId: string | null = null;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += value;
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl); buf = buf.slice(nl + 1);
          if (!line.trim()) continue;
          const ev = JSON.parse(line) as StreamEvent;
          if (ev.type === "meta") setLive({ blocks: [], sources: ev.sources, meta: { tier: ev.tier, model: ev.model, routed: false, routeOk: true, costUsd: null, stop: null } });
          else if (ev.type === "text" || ev.type === "cite") setLive((l) => {
            if (!l) return l;
            const blocks = l.blocks.slice();
            while (blocks.length <= ev.block) blocks.push({ text: "", cites: [] });
            const b = { ...blocks[ev.block] };
            if (ev.type === "text") b.text += ev.text; else b.cites = [...b.cites, ev.cite];
            blocks[ev.block] = b;
            return { ...l, blocks };
          });
          else if (ev.type === "reset") setLive((l) => l && { ...l, blocks: [] });
          else if (ev.type === "done") doneId = ev.messageId;
          else if (ev.type === "error") setError(ev.message);
        }
      }
      if (doneId) { const id = doneId; startTransition(() => router.push(`/lernen/lernzettel/${id}`)); return; }
      if (!doneId) setError((m) => m ?? "Die Verbindung wurde unterbrochen.");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
    setBusy(false);
  }

  const k = KINDS.find((x) => x.value === kind)!;
  return (
    <div className="generator-wrap">
      <form className="card form generator" onSubmit={submit}>
        <h2 className="h3">Mit {aiName} erstellen</h2>
        <div className="segmented" role="radiogroup" aria-label="Werkzeug">
          {KINDS.map((x) => (
            <label key={x.value} className="segmented__item">
              <input type="radio" name="kind" value={x.value} checked={kind === x.value} onChange={() => setKind(x.value)} disabled={busy} />
              <span><Icon name={x.icon} size={18} />{x.label}</span>
            </label>
          ))}
        </div>
        <p className="small muted">{k.hint}</p>
        <div className={`form-row ${kind === "summary" ? "form-row--2" : "form-row--3"}`}>
          <label className="field">
            <span className="field__label">Grundlage</span>
            <select name="scope" value={scope} onChange={(e) => setScope(e.target.value)} disabled={busy}>
              <option value="">Alle Unterlagen des Fachs</option>
              {topics.length > 0 && (
                <optgroup label="Thema">
                  {topics.map((t) => <option key={t.id} value={`t:${t.id}`} disabled={t.docs === 0}>{t.title}{t.docs === 0 ? " (keine Unterlagen)" : ""}</option>)}
                </optgroup>
              )}
              {documents.length > 0 && (
                <optgroup label="Einzelnes Dokument">
                  {documents.map((d) => <option key={d.id} value={`d:${d.id}`}>{d.title}</option>)}
                </optgroup>
              )}
            </select>
          </label>
          {kind !== "summary" ? (
            <label className="field">
              <span className="field__label">Anzahl</span>
              <select name="count" value={count} onChange={(e) => setCount(Number(e.target.value))} disabled={busy}>
                {[5, 10, 15, 20, 30].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          ) : null}
          {aiName === "Claude" && <label className="field">
            <span className="field__label">Modell</span>
            <select name="model" value={model} onChange={(e) => setModel(e.target.value as ModelChoice)} disabled={busy}>
              {MODELS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </label>}
        </div>
        <div className="form-actions">
          {busy && kind !== "summary" && <span className="small muted generator__busy"><span className="spinner" aria-hidden="true" />{aiName} arbeitet – das kann bis zu einer Minute dauern …</span>}
          <button type="submit" className="btn btn--primary" disabled={busy}><Icon name="sparkles" size={18} />{busy ? "Wird erstellt …" : `${k.label} erstellen`}</button>
        </div>
        {notice && <p className="notice notice--ok" role="status">{notice}</p>}
        {error && <p className="notice notice--warn" role="alert">{error}</p>}
      </form>
      {live && (live.blocks.length > 0 ? <AnswerView id="live" blocks={live.blocks} sources={live.sources} meta={live.meta} streaming /> : (
        <div className="answer answer--pending"><span className="spinner" aria-hidden="true" /><span className="muted">{aiName} liest {live.sources.length} Seiten …</span></div>
      ))}
    </div>
  );
}
