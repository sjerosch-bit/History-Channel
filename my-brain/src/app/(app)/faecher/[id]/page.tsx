import Link from "next/link";
import { notFound } from "next/navigation";
import { SubmitButton } from "@/components/ConfirmSubmit";
import { Icon } from "@/components/Icon";
import { ProgressBar } from "@/components/ProgressBar";
import { SubjectBadge } from "@/components/SubjectBadge";
import { TopicForm } from "@/components/TopicForm";
import { TopicItem } from "@/components/TopicItem";
import { DocumentRow } from "@/components/DocumentList";
import { UploadPanel } from "@/components/UploadPanel";
import { documentCountsByTopic, listDocumentsForSubject } from "@/lib/repositories/documents";
import { storageStatus } from "@/lib/storage";
import { archiveSubjectAction } from "@/lib/actions/subjects";
import { LEVELS, SEMESTERS, SEMESTER_KEYS, SUBJECT_COLORS, type Semester } from "@/lib/catalog";
import { getDb } from "@/lib/db/client";
import { getSubject } from "@/lib/repositories/subjects";
import { listTopics, type Topic } from "@/lib/repositories/topics";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getSubject(await getDb(), id);
  return { title: s?.name ?? "Fach" };
}

export default async function SubjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ thema?: string }> }) {
  const { id } = await params;
  const themaFilter = (await searchParams).thema ?? "";
  const db = await getDb();
  const subject = await getSubject(db, id);
  if (!subject) notFound();
  const [topics, documents, docCounts] = await Promise.all([listTopics(db, id), listDocumentsForSubject(db, id), documentCountsByTopic(db, id)]);
  const storage = storageStatus();
  const filterTopic = topics.find((t) => t.id === themaFilter);
  const shownDocs = themaFilter === "ohne" ? documents.filter((d) => !d.topicId) : filterTopic ? documents.filter((d) => d.topicId === filterTopic.id) : documents;
  const done = topics.filter((t) => t.status === "done").length;
  const inProgress = topics.filter((t) => t.status === "in_progress").length;
  const hex = SUBJECT_COLORS[subject.color];

  const groups: { key: Semester | ""; label: string; items: Topic[] }[] = [
    ...SEMESTER_KEYS.map((k) => ({ key: k, label: SEMESTERS[k], items: topics.filter((t) => t.semester === k) })),
    { key: "" as const, label: "Ohne Halbjahr", items: topics.filter((t) => t.semester === "") },
  ].filter((g) => g.items.length > 0);

  return (
    <div className="page" style={{ ["--subject" as string]: hex }}>
      <Link href="/faecher" className="back-link"><Icon name="chevron-left" size={18} />Fächer</Link>

      <header className="subject-hero">
        <SubjectBadge color={subject.color} icon={subject.icon} size={64} />
        <div className="subject-hero__text">
          <h1 className="h1">{subject.name}</h1>
          <div className="tag-row">
            <span className="pill">{subject.shortName}</span>
            {subject.level !== "none" && <span className="pill">{LEVELS[subject.level]}</span>}
            {subject.examNumber && <span className="pill pill--accent">{subject.examNumber}. Prüfungsfach</span>}
            {subject.teacher && <span className="pill">{subject.teacher}</span>}
            {subject.archived && <span className="pill pill--planned">Archiviert</span>}
          </div>
          {subject.description && <p className="muted subject-hero__desc">{subject.description}</p>}
        </div>
        <div className="subject-hero__actions">
          <Link href={`/faecher/${id}/bearbeiten`} className="btn btn--ghost"><Icon name="edit" size={18} />Bearbeiten</Link>
          {subject.archived && (
            <form action={archiveSubjectAction}>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="archived" value="0" />
              <SubmitButton className="btn btn--ghost"><Icon name="restore" size={18} />Wiederherstellen</SubmitButton>
            </form>
          )}
        </div>
      </header>

      <section className="stats stats--compact" aria-label="Lernstand">
        <div className="stat"><span className="stat__value">{topics.length}</span><span className="stat__label">Themen</span></div>
        <div className="stat"><span className="stat__value">{inProgress}</span><span className="stat__label">in Arbeit</span></div>
        <div className="stat"><span className="stat__value">{done}</span><span className="stat__label">gelernt</span></div>
        <div className="stat stat--progress">
          <span className="stat__label">Fortschritt {topics.length ? Math.round((done / topics.length) * 100) : 0} %</span>
          <ProgressBar done={done} total={topics.length} color={hex} />
        </div>
      </section>

      <div className="subject-layout">
        <section className="section">
          <h2 className="h2">Themen</h2>
          <div className="card">
            <TopicForm subjectId={id} />
          </div>
          {groups.length === 0 ? (
            <p className="muted card">Noch keine Themen. Lege oben das erste Thema an – z. B. aus deinem Kursplan.</p>
          ) : (
            groups.map((g) => (
              <div key={g.key || "none"} className="topic-group">
                <h3 className="topic-group__title">{g.label} <span className="muted">· {g.items.length}</span></h3>
                <ul className="card list topic-list">
                  {g.items.map((t) => <TopicItem key={t.id} topic={t} docCount={docCounts.get(t.id) ?? 0} />)}
                </ul>
              </div>
            ))
          )}
        </section>

        <section className="section" id="unterlagen">
          <div className="section-head">
            <h2 className="h2">Unterlagen <span className="muted">· {documents.length}</span></h2>
          </div>
          <div className="card">
            <UploadPanel subjectId={id} topics={topics.map((t) => ({ id: t.id, title: t.title }))} storageProblem={storage.ready ? undefined : storage.problem} />
          </div>
          {documents.length > 0 && (
            <nav className="filter-chips" aria-label="Unterlagen nach Thema filtern">
              <Link href={`/faecher/${id}#unterlagen`} className="chip" aria-current={!themaFilter ? "true" : undefined} scroll={false}>Alle</Link>
              {topics.filter((t) => docCounts.get(t.id)).map((t) => (
                <Link key={t.id} href={`/faecher/${id}?thema=${t.id}#unterlagen`} className="chip" aria-current={themaFilter === t.id ? "true" : undefined} scroll={false}>
                  {t.title} · {docCounts.get(t.id)}
                </Link>
              ))}
              {documents.some((d) => !d.topicId) && (
                <Link href={`/faecher/${id}?thema=ohne#unterlagen`} className="chip" aria-current={themaFilter === "ohne" ? "true" : undefined} scroll={false}>Ohne Thema</Link>
              )}
            </nav>
          )}
          {documents.length === 0 ? (
            <p className="muted small">Noch keine Unterlagen. Lade Skripte, Arbeitsblätter, Folien oder Fotos vom Tafelbild hoch.</p>
          ) : shownDocs.length === 0 ? (
            <p className="muted small">Keine Unterlagen für diesen Filter.</p>
          ) : (
            <ul className="card list">{shownDocs.map((d) => <DocumentRow key={d.id} d={d} />)}</ul>
          )}
          <Link href={`/lernen/${id}`} className="card ask-card">
            <span className="ask-card__icon"><Icon name="book" /></span>
            <span>
              <strong>Lernen: Lernzettel, Karteikarten, Abfragen</strong>
              <span className="small muted">Aus diesen Unterlagen erstellen und wiederholen.</span>
            </span>
          </Link>
          <Link href={`/fragen?fach=${id}`} className="card ask-card">
            <span className="ask-card__icon"><Icon name="sparkles" /></span>
            <span>
              <strong>Frage zu diesem Fach stellen</strong>
              <span className="small muted">Claude antwortet zuerst aus diesen Unterlagen – mit Quellenangabe.</span>
            </span>
          </Link>
        </section>
      </div>
    </div>
  );
}
