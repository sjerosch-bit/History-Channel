import Link from "next/link";
import { notFound } from "next/navigation";
import { SubmitButton } from "@/components/ConfirmSubmit";
import { Icon } from "@/components/Icon";
import { NotAvailable } from "@/components/NotAvailable";
import { ProgressBar } from "@/components/ProgressBar";
import { SubjectBadge } from "@/components/SubjectBadge";
import { TopicForm } from "@/components/TopicForm";
import { TopicItem } from "@/components/TopicItem";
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

export default async function SubjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await getDb();
  const subject = await getSubject(db, id);
  if (!subject) notFound();
  const topics = await listTopics(db, id);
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
                  {g.items.map((t) => <TopicItem key={t.id} topic={t} />)}
                </ul>
              </div>
            ))
          )}
        </section>

        <aside className="section subject-side">
          <h2 className="h2">Unterlagen &amp; KI</h2>
          <NotAvailable featureKey="upload" icon="upload">
            <button className="btn btn--ghost btn--block" disabled aria-disabled="true"><Icon name="upload" size={18} />Dokument hochladen</button>
          </NotAvailable>
          <NotAvailable featureKey="ai" icon="sparkles">
            <p className="small muted">Grundprinzip: Deine Unterlagen haben Vorrang. Ergänzungen aus Allgemeinwissen werden klar als solche gekennzeichnet.</p>
          </NotAvailable>
        </aside>
      </div>
    </div>
  );
}
