import Link from "next/link";
import { notFound } from "next/navigation";
import { CardSourceLine } from "@/components/CardSourceLine";
import { AddCardForm, EditCardForm } from "@/components/CardForms";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { Icon } from "@/components/Icon";
import { LearnGenerator } from "@/components/LearnGenerator";
import { SetupHint } from "@/components/AiParts";
import { SubjectBadge } from "@/components/SubjectBadge";
import { deleteCardAction } from "@/lib/actions/learn";
import { aiConfigured } from "@/lib/ai/client";
import { PROVIDER_LABEL, aiProvider } from "@/lib/ai/provider";
import { getDefaultModel } from "@/lib/ai/budget";
import { formatUsd } from "@/lib/ai/models";
import { getDb } from "@/lib/db/client";
import { todayIso } from "@/lib/dates";
import { documentCountsByTopic, listDocumentsForSubject } from "@/lib/repositories/documents";
import { listCards, listQuizzes, listSummaries } from "@/lib/repositories/learn";
import { getSubject } from "@/lib/repositories/subjects";
import { listTopics } from "@/lib/repositories/topics";

export const metadata = { title: "Lernen" };

const dateDe = (iso: string) => new Date(iso).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" });

export default async function LearnSubjectPage({ params, searchParams }: { params: Promise<{ fachId: string }>; searchParams: Promise<{ grundlage?: string }> }) {
  const { fachId } = await params;
  const { grundlage = "" } = await searchParams;
  const db = await getDb();
  const subject = await getSubject(db, fachId);
  if (!subject) notFound();
  const today = todayIso();
  const [topics, docs, counts, cards, summaries, quizzes, defaultModel] = await Promise.all([
    listTopics(db, fachId), listDocumentsForSubject(db, fachId), documentCountsByTopic(db, fachId),
    listCards(db, fachId), listSummaries(db, fachId), listQuizzes(db, fachId), getDefaultModel(db),
  ]);
  const textDocs = docs.filter((d) => d.textStatus === "extracted");
  const due = cards.filter((c) => c.dueOn <= today).length;
  const mastered = cards.filter((c) => c.box >= 4).length;

  return (
    <div className="page">
      <Link href="/lernen" className="back-link"><Icon name="chevron-left" size={18} />Lernen</Link>
      <header className="page-head">
        <div className="learn-head">
          <SubjectBadge color={subject.color} icon={subject.icon} size={48} />
          <div>
            <p className="eyebrow">Lernen</p>
            <h1 className="h1">{subject.name}</h1>
          </div>
        </div>
        <Link href={`/faecher/${fachId}`} className="btn btn--ghost"><Icon name="folder" size={18} />Fachseite</Link>
      </header>

      {!aiConfigured() ? <SetupHint /> : textDocs.length === 0 ? (
        <p className="notice notice--warn">Für dieses Fach gibt es noch keine Unterlagen mit erkanntem Text. Lade auf der <Link href={`/faecher/${fachId}`} className="link">Fachseite</Link> Unterlagen hoch – dann kann die KI daraus Lernzettel, Karteikarten und Abfragen erstellen. Eigene Karteikarten kannst du schon jetzt anlegen.</p>
      ) : (
        <LearnGenerator
          subjectId={fachId}
          topics={topics.map((t) => ({ id: t.id, title: t.title, docs: counts.get(t.id) ?? 0 }))}
          documents={textDocs.map((d) => ({ id: d.id, title: d.title }))}
          defaultModel={defaultModel} aiName={PROVIDER_LABEL[aiProvider() ?? "anthropic"]}
          initialScope={/^[td]:[\w-]+$/.test(grundlage) ? grundlage : ""}
        />
      )}

      <section className="section" id="karteikarten">
        <div className="section-head">
          <h2 className="h2">Karteikarten</h2>
          {due > 0 ? (
            <Link href={`/lernen/${fachId}/wiederholen`} className="btn btn--primary"><Icon name="book" size={18} />Wiederholen ({due} fällig)</Link>
          ) : cards.length > 0 ? <span className="pill pill--done">Heute alles wiederholt</span> : null}
        </div>
        {cards.length > 0 && (
          <div className="stats stats--compact">
            <div className="stat"><span className="stat__label">Karten</span><span className="stat__value">{cards.length}</span></div>
            <div className="stat"><span className="stat__label">Heute fällig</span><span className="stat__value">{due}</span></div>
            <div className="stat"><span className="stat__label">Sicher (Fach 4–5)</span><span className="stat__value">{mastered}</span></div>
          </div>
        )}
        <details className="card disclosure">
          <summary>Eigene Karte anlegen (kostenlos)</summary>
          <AddCardForm subjectId={fachId} topics={topics.map((t) => ({ id: t.id, title: t.title }))} />
        </details>
        {cards.length === 0 ? <p className="muted small">Noch keine Karteikarten.</p> : (
          <ul className="card list card-list">
            {cards.map((c) => (
              <li key={c.id} className="card-item">
                <details>
                  <summary>
                    <span className="card-item__front">{c.front}</span>
                    <span className="small muted">Fach {c.box}{c.topicTitle ? ` · ${c.topicTitle}` : ""}{c.origin === "manual" ? " · eigene Karte" : ""}{c.dueOn <= today ? " · fällig" : ""}</span>
                  </summary>
                  <div className="card-item__body">
                    <p>{c.general && <span className="origin-tag origin-tag--general">Allgemeinwissen</span>}{c.back}</p>
                    <CardSourceLine source={c.source} />
                    <EditCardForm id={c.id} front={c.front} back={c.back} />
                    <form action={deleteCardAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <ConfirmSubmit message="Diese Karte löschen?" className="btn btn--danger"><Icon name="trash" size={18} />Karte löschen</ConfirmSubmit>
                    </form>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="two-col">
        <section className="section">
          <h2 className="h2">Lernzettel</h2>
          {summaries.length === 0 ? <p className="muted small">Noch keine Lernzettel.</p> : (
            <ul className="card list">
              {summaries.map((s) => (
                <li key={s.id}>
                  <Link href={`/lernen/lernzettel/${s.id}`} className="list-row conv-row">
                    <Icon name="file" size={18} />
                    <span className="list-row__text"><span className="truncate conv-row__title">{s.title}</span><span className="small muted">{dateDe(s.createdAt)} · {formatUsd(s.costUsd)}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="section">
          <h2 className="h2">Abfragen</h2>
          {quizzes.length === 0 ? <p className="muted small">Noch keine Abfragen.</p> : (
            <ul className="card list">
              {quizzes.map((q) => (
                <li key={q.id}>
                  <Link href={`/lernen/abfrage/${q.id}`} className="list-row conv-row">
                    <Icon name="check" size={18} />
                    <span className="list-row__text">
                      <span className="truncate conv-row__title">{q.title}</span>
                      <span className="small muted">{q.questions.length} Fragen · {q.attempts === 0 ? "noch nicht gemacht" : `bestes Ergebnis ${q.bestScore}/${q.questions.length}`}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
