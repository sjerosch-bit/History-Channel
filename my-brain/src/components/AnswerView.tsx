import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { answerOrigin, joinBlocks, parseAnswer, type AnswerBlock, type Inline, type SourceRef, type StopReason } from "@/lib/ai/format";
import { TIERS, formatUsd, modelName, type Tier } from "@/lib/ai/models";
import { Icon } from "./Icon";

function renderInline(inl: Inline[], sources: Map<number, SourceRef>, prefix: string): ReactNode[] {
  return inl.map((x, i) => {
    const key = `${prefix}-${i}`;
    if (x.t === "text") return <Fragment key={key}>{x.v}</Fragment>;
    if (x.t === "bold") return <strong key={key}>{x.v}</strong>;
    const s = sources.get(x.n);
    return (
      <a key={key} className="cite" href={`#quelle-${prefix.split(":")[0]}-${x.n}`} title={s ? `${s.documentTitle} – ${s.locator}` : undefined}>
        {x.n}
      </a>
    );
  });
}

const GENERAL_LABEL = <span className="origin-tag origin-tag--general">Allgemeinwissen</span>;

export type AnswerMeta = { tier: Tier; model: string; routed: boolean; costUsd: number | null; stop: StopReason | null; routeOk: boolean };

/** Antwort mit nummerierten Belegen aus den eigenen Unterlagen; Allgemeinwissen deutlich markiert. */
export function AnswerView({ id, blocks, sources, meta, streaming = false }: { id: string; blocks: AnswerBlock[]; sources: SourceRef[]; meta: AnswerMeta; streaming?: boolean }) {
  const nodes = parseAnswer(joinBlocks(blocks));
  const byN = new Map(sources.map((s) => [s.n, s]));
  const used = new Map<number, string[]>();
  for (const b of blocks) for (const c of b.cites) {
    const q = used.get(c.n) ?? [];
    if (c.quote.trim() && !q.includes(c.quote)) q.push(c.quote);
    used.set(c.n, q);
  }
  const origin = answerOrigin(nodes);
  const citedSources = sources.filter((s) => used.has(s.n));
  const fromDocs = citedSources.length > 0;

  return (
    <article className="answer" aria-busy={streaming || undefined}>
      {!streaming && (
        <div className="answer__origin">
          {fromDocs && <span className="origin-tag origin-tag--docs"><Icon name="file" size={14} />Aus deinen Unterlagen ({citedSources.length} {citedSources.length === 1 ? "Quelle" : "Quellen"})</span>}
          {origin.general > 0 && <span className="origin-tag origin-tag--general"><Icon name="globe" size={14} />Enthält Allgemeinwissen</span>}
          {!fromDocs && origin.general === 0 && origin.total > 0 && <span className="origin-tag origin-tag--warn"><Icon name="info" size={14} />Ohne Beleg aus deinen Unterlagen</span>}
        </div>
      )}
      <div className="answer__body">
        {nodes.map((n, i) => {
          const k = `${id}:${i}`;
          if (n.t === "h") return <h3 key={k} className={n.general ? "is-general" : undefined}>{n.general && GENERAL_LABEL}{renderInline(n.inl, byN, k)}</h3>;
          if (n.t === "p") return <p key={k} className={n.general ? "is-general" : undefined}>{n.general && GENERAL_LABEL}{renderInline(n.inl, byN, k)}</p>;
          const Tag = n.t;
          return (
            <Tag key={k}>
              {n.items.map((it, j) => (
                <li key={j} className={it.general ? "is-general" : undefined}>{it.general && GENERAL_LABEL}{renderInline(it.inl, byN, `${k}.${j}`)}</li>
              ))}
            </Tag>
          );
        })}
        {streaming && <span className="answer__cursor" aria-hidden="true" />}
      </div>

      {meta.stop === "refusal" && <p className="notice notice--warn">Die KI hat diese Frage abgelehnt. Formuliere sie bitte anders.</p>}
      {meta.stop === "max_tokens" && <p className="notice notice--warn">Die Antwort wurde wegen ihrer Länge abgeschnitten.</p>}
      {meta.stop === "error" && <p className="notice notice--warn">Die Antwort ist unvollständig (Verbindungsfehler).</p>}

      {citedSources.length > 0 && (
        <section className="sources" aria-label="Quellen aus deinen Unterlagen">
          <h4 className="sources__title">Quellen aus deinen Unterlagen</h4>
          <ol>
            {citedSources.map((s) => (
              <li key={s.n} id={`quelle-${id}-${s.n}`}>
                <span className="cite cite--static">{s.n}</span>
                <div>
                  <Link href={`/dokumente/${s.documentId}${s.locator === "Text" ? "" : `#seite-${s.page}`}`} className="link">
                    {s.documentTitle} – {s.locator}
                  </Link>
                  <span className="muted small"> · {s.subjectName}{s.topicTitle ? ` · ${s.topicTitle}` : ""}</span>
                  {(used.get(s.n) ?? []).slice(0, 3).map((q, i) => <blockquote key={i} className="sources__quote">„{q.trim()}“</blockquote>)}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
      {!streaming && sources.length === 0 && (
        <p className="small muted">In deinen Unterlagen wurde zu dieser Frage nichts Passendes gefunden.</p>
      )}

      <footer className="answer__meta small muted">
        <span><Icon name="sparkles" size={14} /> {modelName(meta.model)}</span>
        <span>{meta.routed ? (meta.routeOk ? `automatisch gewählt: ${TIERS[meta.tier].label}` : "automatisch (Einordnung fehlgeschlagen → Opus)") : meta.model.startsWith("gemini") ? "Gratis-Kontingent" : "von dir gewählt"}</span>
        {meta.costUsd != null && <span>Kosten: {formatUsd(meta.costUsd)}</span>}
      </footer>
    </article>
  );
}
