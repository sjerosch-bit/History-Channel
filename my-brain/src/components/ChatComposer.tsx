"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import type { AnswerBlock, SourceRef, StreamEvent } from "@/lib/ai/format";
import { MODEL_CHOICES, type ModelChoice } from "@/lib/ai/models";
import { AnswerView, type AnswerMeta } from "./AnswerView";
import { Icon } from "./Icon";

type Live = { question: string; blocks: AnswerBlock[]; sources: SourceRef[]; meta: AnswerMeta | null; phase: "thinking" | "writing" };

export function ChatComposer({
  conversationId,
  subjects,
  defaultSubjectId = "",
  fixedScope,
  defaultModel = "auto",
  aiName = "Claude",
}: {
  conversationId?: string;
  subjects?: { id: string; name: string }[];
  defaultSubjectId?: string;
  fixedScope?: string;
  defaultModel?: ModelChoice;
  /** Gemini: kein Modellwähler (ein kostenloses Modell). */
  aiName?: string;
}) {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [subjectId, setSubjectId] = useState(defaultSubjectId);
  const [model, setModel] = useState<ModelChoice>(defaultModel);
  const [live, setLive] = useState<Live | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);
  const [navigating, startTransition] = useTransition();

  async function submit(e?: FormEvent) {
    e?.preventDefault();
    const q = question.trim();
    if (busy.current || q.length < 2) return;
    busy.current = true;
    setError(null);
    setLive({ question: q, blocks: [], sources: [], meta: null, phase: "thinking" });
    let convId = conversationId ?? null;
    let finished = false;
    try {
      const res = await fetch("/api/fragen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, conversationId, subjectId: conversationId ? undefined : subjectId || undefined, model }),
      });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.error ?? `Fehler ${res.status}`);
      }
      setQuestion("");
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += value;
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl);
          buf = buf.slice(nl + 1);
          if (!line.trim()) continue;
          const ev = JSON.parse(line) as StreamEvent;
          if (ev.type === "meta") {
            convId = ev.conversationId;
            setLive((l) => l && { ...l, sources: ev.sources, meta: { tier: ev.tier, model: ev.model, routed: ev.routed, routeOk: ev.routeOk, costUsd: null, stop: null } });
          } else if (ev.type === "text" || ev.type === "cite") {
            setLive((l) => {
              if (!l) return l;
              const blocks = l.blocks.slice();
              while (blocks.length <= ev.block) blocks.push({ text: "", cites: [] });
              const b = { ...blocks[ev.block] };
              if (ev.type === "text") b.text += ev.text;
              else b.cites = [...b.cites, ev.cite];
              blocks[ev.block] = b;
              return { ...l, blocks, phase: "writing" };
            });
          } else if (ev.type === "reset") {
            setLive((l) => l && { ...l, blocks: [], meta: l.meta && { ...l.meta, model: ev.model } });
          } else if (ev.type === "done") {
            finished = true;
          } else if (ev.type === "error") {
            setError(ev.message);
          }
        }
      }
      if (!finished) setError((m) => m ?? "Die Verbindung wurde unterbrochen. Bereits erzeugter Text ist gespeichert.");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setLive(null);
    } finally {
      busy.current = false;
    }
    // Gespeicherte Antwort anzeigen; Live-Ansicht erst im selben Übergang ausblenden (kein Flackern).
    if (!convId) return;
    startTransition(() => {
      if (conversationId) router.refresh();
      else router.push(`/fragen/${convId}`);
      setLive(null);
    });
  }

  function onKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
  }

  const pending = live !== null || navigating;
  return (
    <>
      {live && (
        <div className="chat-turn" aria-live="polite">
          <div className="bubble bubble--user">{live.question}</div>
          {live.phase === "thinking" || !live.meta ? (
            <div className="answer answer--pending">
              <span className="spinner" aria-hidden="true" />
              <span className="muted">{live.meta ? `${aiName} denkt nach … (${live.sources.length} passende Stellen gefunden)` : "Suche in deinen Unterlagen …"}</span>
            </div>
          ) : (
            <AnswerView id="live" blocks={live.blocks} sources={live.sources} meta={live.meta} streaming />
          )}
        </div>
      )}
      {error && <p className="notice notice--warn" role="alert">{error}</p>}
      <form className="card composer" onSubmit={submit}>
        <label className="field">
          <span className="sr-only">Deine Frage</span>
          <textarea
            name="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={onKey}
            rows={3}
            maxLength={4000}
            placeholder={conversationId ? "Rückfrage stellen …" : "Was möchtest du wissen? z. B. „Warum scheiterte die Weimarer Republik?“"}
            disabled={pending}
          />
        </label>
        <div className="composer__bar">
          {fixedScope ? (
            <span className="pill"><Icon name="folder" size={14} />{fixedScope}</span>
          ) : subjects ? (
            <label className="field field--inline">
              <span className="field__label">Suchen in</span>
              <select name="subjectId" value={subjectId} onChange={(e) => setSubjectId(e.target.value)} disabled={pending}>
                <option value="">Allen Fächern</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
          ) : null}
          {aiName === "Claude" && <label className="field field--inline">
            <span className="field__label">Modell</span>
            <select name="model" value={model} onChange={(e) => setModel(e.target.value as ModelChoice)} disabled={pending} title={MODEL_CHOICES.find((c) => c.value === model)?.hint}>
              {MODEL_CHOICES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </label>}
          <button type="submit" className="btn btn--primary composer__send" disabled={pending || question.trim().length < 2}>
            <Icon name="sparkles" size={18} />{pending ? "Antwortet …" : "Fragen"}
          </button>
        </div>
        <p className="small muted composer__hint">{aiName === "Claude" ? MODEL_CHOICES.find((c) => c.value === model)?.hint : `${aiName} im Gratis-Kontingent – kostenlos, mit Tageslimit`}</p>
      </form>
    </>
  );
}
