import Link from "next/link";
import { ConfirmSubmit, SubmitButton } from "@/components/ConfirmSubmit";
import { DefaultSubjectsForm } from "@/components/DefaultSubjectsForm";
import { Icon } from "@/components/Icon";
import { SubjectBadge } from "@/components/SubjectBadge";
import { archiveSubjectAction, deleteSubjectAction, moveSubjectAction } from "@/lib/actions/subjects";
import { LEVELS } from "@/lib/catalog";
import { getDb } from "@/lib/db/client";
import { listSubjects } from "@/lib/repositories/subjects";

export const metadata = { title: "Fächer" };

export default async function SubjectsPage({ searchParams }: { searchParams: Promise<{ angelegt?: string }> }) {
  const created = Number((await searchParams).angelegt);
  const db = await getDb();
  const [active, archived] = await Promise.all([listSubjects(db), listSubjects(db, { archived: true })]);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Verwaltung</p>
          <h1 className="h1">Fächer</h1>
        </div>
        <Link href="/faecher/neu" className="btn btn--primary"><Icon name="plus" size={18} />Neues Fach</Link>
      </header>

      {Number.isInteger(created) && created >= 0 && (
        <p className="notice notice--ok" role="status">
          <Icon name="check" size={18} />
          {created === 0 ? "Keine neuen Fächer angelegt – die gewählten gibt es schon." : `${created} ${created === 1 ? "Fach" : "Fächer"} angelegt.`}
        </p>
      )}

      {active.length === 0 && <DefaultSubjectsForm existing={archived.map((s) => s.name)} />}

      {active.length > 0 && (
        <section className="section">
          <h2 className="h3 muted-heading">Aktiv ({active.length})</h2>
          <ul className="card list manage-list">
            {active.map((s) => (
              <li key={s.id} className="manage-row">
                <Link href={`/faecher/${s.id}`} className="manage-row__main">
                  <SubjectBadge color={s.color} icon={s.icon} size={40} />
                  <span className="list-row__text">
                    <span className="manage-row__name">{s.name} <span className="muted small">· {s.shortName}</span></span>
                    <span className="small muted">
                      {[s.level !== "none" ? LEVELS[s.level] : null, s.examNumber ? `${s.examNumber}. Prüfungsfach` : null, `${s.topicCount} Themen`, s.documentCount ? `${s.documentCount} Unterlagen` : null, s.teacher || null]
                        .filter(Boolean).join(" · ")}
                    </span>
                  </span>
                </Link>
                <div className="manage-row__actions">
                  <form action={moveSubjectAction}>
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="direction" value="up" />
                    <SubmitButton className="icon-btn" label={`${s.name} nach oben`}><Icon name="arrow-up" size={18} /></SubmitButton>
                  </form>
                  <form action={moveSubjectAction}>
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="direction" value="down" />
                    <SubmitButton className="icon-btn" label={`${s.name} nach unten`}><Icon name="arrow-down" size={18} /></SubmitButton>
                  </form>
                  <Link href={`/faecher/${s.id}/bearbeiten`} className="icon-btn" aria-label={`${s.name} bearbeiten`} title="Bearbeiten"><Icon name="edit" size={18} /></Link>
                  <form action={archiveSubjectAction}>
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="archived" value="1" />
                    <SubmitButton className="icon-btn" label={`${s.name} archivieren`}><Icon name="archive" size={18} /></SubmitButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {active.length > 0 && (
        <details className="card disclosure">
          <summary>Weitere Standardfächer hinzufügen</summary>
          <DefaultSubjectsForm existing={[...active, ...archived].map((s) => s.name)} />
        </details>
      )}

      <section className="section">
        <h2 className="h3 muted-heading">Archiv ({archived.length})</h2>
        {archived.length === 0 ? (
          <p className="small muted">Archivierte Fächer verschwinden aus Dashboard und Navigation, bleiben aber mit allen Themen erhalten.</p>
        ) : (
          <ul className="card list manage-list">
            {archived.map((s) => (
              <li key={s.id} className="manage-row manage-row--archived">
                <Link href={`/faecher/${s.id}`} className="manage-row__main">
                  <SubjectBadge color={s.color} icon={s.icon} size={40} />
                  <span className="list-row__text">
                    <span className="manage-row__name">{s.name}</span>
                    <span className="small muted">{s.topicCount} Themen · {s.documentCount} Unterlagen · archiviert</span>
                  </span>
                </Link>
                <div className="manage-row__actions">
                  <form action={archiveSubjectAction}>
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="archived" value="0" />
                    <SubmitButton className="icon-btn" label={`${s.name} wiederherstellen`}><Icon name="restore" size={18} /></SubmitButton>
                  </form>
                  <form action={deleteSubjectAction}>
                    <input type="hidden" name="id" value={s.id} />
                    <ConfirmSubmit className="icon-btn icon-btn--danger" label={`${s.name} endgültig löschen`} message={`„${s.name}“ mit allen ${s.topicCount} Themen und ${s.documentCount} Unterlagen endgültig löschen? Das kann nicht rückgängig gemacht werden.`}>
                      <Icon name="trash" size={18} />
                    </ConfirmSubmit>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
