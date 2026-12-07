import Link from "next/link";
import { Icon } from "@/components/Icon";
import { ProgressBar } from "@/components/ProgressBar";
import { SubjectBadge } from "@/components/SubjectBadge";
import { LEVELS, SUBJECT_COLORS, TOPIC_STATUS } from "@/lib/catalog";
import { daysUntil, formatDateLong, formatToday, greeting } from "@/lib/dates";
import { getDb } from "@/lib/db/client";
import { FEATURES, phaseLabel } from "@/lib/features";
import { getSettings } from "@/lib/repositories/settings";
import { listSubjects } from "@/lib/repositories/subjects";
import { recentTopics } from "@/lib/repositories/topics";
import { documentStats, recentDocuments } from "@/lib/repositories/documents";
import { DocumentRow } from "@/components/DocumentList";
import { learnStats } from "@/lib/repositories/learn";
import { todayIso } from "@/lib/dates";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const db = await getDb();
  const [subjects, recent, settings, docStats, recentDocs, learn] = await Promise.all([
    listSubjects(db), recentTopics(db, 6), getSettings(db), documentStats(db), recentDocuments(db, 5), learnStats(db, todayIso()),
  ]);
  const dueBySubject = subjects.filter((s) => !s.archived).map((s) => ({ s, due: learn.get(s.id)?.due ?? 0 })).filter((x) => x.due > 0);
  const totalDue = dueBySubject.reduce((n, x) => n + x.due, 0);
  const totalTopics = subjects.reduce((n, s) => n + s.topicCount, 0);
  const doneTopics = subjects.reduce((n, s) => n + s.doneCount, 0);
  const inProgress = subjects.reduce((n, s) => n + s.inProgressCount, 0);
  const days = settings.abiturDate ? daysUntil(settings.abiturDate) : null;
  const planned = FEATURES.filter((f) => f.status === "planned");

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{formatToday()}</p>
          <h1 className="h1">{greeting()}{settings.studentName ? `, ${settings.studentName}` : ""}</h1>
        </div>
        <Link href="/faecher/neu" className="btn btn--primary"><Icon name="plus" size={18} />Neues Fach</Link>
      </header>

      {totalDue > 0 && (
        <section className="card due-banner" aria-label="Heute fällig">
          <span className="ask-card__icon"><Icon name="book" /></span>
          <div>
            <strong>Heute fällig: {totalDue} {totalDue === 1 ? "Karteikarte" : "Karteikarten"}</strong>
            <div className="due-banner__links">
              {dueBySubject.map(({ s, due }) => (
                <Link key={s.id} href={`/lernen/${s.id}/wiederholen`} className="chip">{s.name} ({due})</Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="stats" aria-label="Überblick">
        <div className="stat stat--hero">
          <span className="stat__icon"><Icon name="calendar" /></span>
          {days === null ? (
            <>
              <span className="stat__label">Abitur-Countdown</span>
              <Link href="/einstellungen" className="stat__link">Prüfungsdatum festlegen →</Link>
            </>
          ) : (
            <>
              <span className="stat__value">{days >= 0 ? days : "–"}</span>
              <span className="stat__label">
                {days > 1 && `Tage bis zum Abitur (${formatDateLong(settings.abiturDate)})`}
                {days === 1 && "Tag bis zum Abitur – morgen geht’s los!"}
                {days === 0 && "Heute ist Abitur. Viel Erfolg!"}
                {days < 0 && `Abitur am ${formatDateLong(settings.abiturDate)} liegt hinter dir`}
              </span>
            </>
          )}
        </div>
        <Link href="/unterlagen" className="stat stat--link">
          <span className="stat__value">{docStats.count}</span>
          <span className="stat__label">Unterlagen · {subjects.length} Fächer</span>
        </Link>
        <div className="stat">
          <span className="stat__value">{totalTopics}</span>
          <span className="stat__label">Themen · {inProgress} in Arbeit</span>
        </div>
        <div className="stat">
          <span className="stat__value">{totalTopics ? Math.round((doneTopics / totalTopics) * 100) : 0}<small>%</small></span>
          <span className="stat__label">{doneTopics} von {totalTopics} gelernt</span>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="h2">Meine Fächer</h2>
          <Link href="/faecher" className="link">Verwalten</Link>
        </div>
        {subjects.length === 0 ? (
          <div className="card empty">
            <Icon name="grid" size={32} />
            <h3 className="h3">Noch keine Fächer</h3>
            <p className="muted">Lege deine Oberstufenfächer an – einzeln oder per Schnellstart.</p>
            <Link href="/faecher" className="btn btn--primary">Fächer einrichten</Link>
          </div>
        ) : (
          <div className="subject-grid">
            {subjects.map((s) => (
              <Link key={s.id} href={`/faecher/${s.id}`} className="subject-card" style={{ ["--subject" as string]: SUBJECT_COLORS[s.color] }}>
                <div className="subject-card__top">
                  <SubjectBadge color={s.color} icon={s.icon} size={44} />
                  <div className="subject-card__tags">
                    {s.level !== "none" && <span className="pill">{s.level}</span>}
                    {s.examNumber && <span className="pill pill--accent">P{s.examNumber}</span>}
                  </div>
                </div>
                <h3 className="subject-card__name">{s.name}</h3>
                <p className="small muted">
                  {s.topicCount === 0 ? "Noch keine Themen" : `${s.doneCount}/${s.topicCount} Themen gelernt`}
                  {s.documentCount > 0 && ` · ${s.documentCount} ${s.documentCount === 1 ? "Unterlage" : "Unterlagen"}`}
                  {s.level !== "none" && <span className="sr-only">, {LEVELS[s.level]}</span>}
                </p>
                <ProgressBar done={s.doneCount} total={s.topicCount} color={SUBJECT_COLORS[s.color]} />
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="two-col">
        <section className="section">
          <h2 className="h2">Zuletzt bearbeitet</h2>
          {recent.length === 0 ? (
            <p className="muted card">Sobald du Themen anlegst, erscheinen sie hier.</p>
          ) : (
            <ul className="card list">
              {recent.map((t) => (
                <li key={t.id}>
                  <Link href={`/faecher/${t.subjectId}`} className="list-row">
                    <SubjectBadge color={t.subjectColor} icon={t.subjectIcon} size={32} />
                    <span className="list-row__text">
                      <span className="truncate">{t.title}</span>
                      <span className="small muted">{t.subjectName}</span>
                    </span>
                    <span className={`pill pill--${t.status}`}>{TOPIC_STATUS[t.status]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="section">
          <div className="section-head">
            <h2 className="h2">Neue Unterlagen</h2>
            <Link href="/unterlagen" className="link">Alle</Link>
          </div>
          {recentDocs.length === 0 ? (
            <p className="muted card">Lade auf der Seite eines Fachs deine ersten Unterlagen hoch.</p>
          ) : (
            <ul className="card list">{recentDocs.map((d) => <DocumentRow key={d.id} d={d} showSubject />)}</ul>
          )}
        </section>
      </div>

      <section className="section">
          <h2 className="h2">In Vorbereitung</h2>
          <ul className="card list">
            {planned.map((f) => (
              <li key={f.key} className="list-row list-row--static">
                <span className="list-row__text">
                  <span>{f.title}</span>
                  <span className="small muted">{f.description}</span>
                </span>
                <span className="pill pill--planned">{phaseLabel(f)}</span>
              </li>
            ))}
          </ul>
          <p className="small muted note">Diese Funktionen sind noch nicht eingebaut.</p>
      </section>
    </div>
  );
}
