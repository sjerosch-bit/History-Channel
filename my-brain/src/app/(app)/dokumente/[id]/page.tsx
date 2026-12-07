import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { DocumentEditForm } from "@/components/DocumentEditForm";
import { TEXT_STATUS } from "@/components/DocumentList";
import { Icon } from "@/components/Icon";
import { SubjectBadge } from "@/components/SubjectBadge";
import { deleteDocumentAction } from "@/lib/actions/documents";
import { getDb } from "@/lib/db/client";
import { KIND_LABELS, formatBytes } from "@/lib/documents-catalog";
import { getDocumentItem, getPages } from "@/lib/repositories/documents";
import { listSubjects } from "@/lib/repositories/subjects";
import { listTopics } from "@/lib/repositories/topics";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const d = await getDocumentItem(await getDb(), (await params).id);
  return { title: d?.title ?? "Dokument" };
}

export default async function DocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await getDb();
  const doc = await getDocumentItem(db, id);
  if (!doc || doc.status !== "ready") notFound();
  const [pages, active, archived] = await Promise.all([getPages(db, id), listSubjects(db), listSubjects(db, { archived: true })]);
  const subjectOptions = await Promise.all(
    [...active, ...archived].map(async (s) => ({ id: s.id, name: s.archived ? `${s.name} (archiviert)` : s.name, topics: (await listTopics(db, s.id)).map((t) => ({ id: t.id, title: t.title })) })),
  );
  const fileUrl = `/api/dokumente/${id}/datei`;
  const unit = doc.kind === "presentation" ? "Folie" : "Seite";
  const status = TEXT_STATUS[doc.textStatus];

  return (
    <div className="page">
      <Link href={`/faecher/${doc.subjectId}`} className="back-link"><Icon name="chevron-left" size={18} />{doc.subjectName}</Link>

      <header className="subject-hero">
        <SubjectBadge color={doc.subjectColor} icon={doc.subjectIcon} size={56} />
        <div className="subject-hero__text">
          <h1 className="h1 doc-title">{doc.title}</h1>
          <div className="tag-row">
            <span className="pill">{KIND_LABELS[doc.kind]}</span>
            <span className="pill">{formatBytes(doc.sizeBytes)}</span>
            {doc.pageCount !== null && <span className="pill">{doc.pageCount} {doc.kind === "presentation" ? "Folien" : "Seiten"}</span>}
            {doc.topicTitle && <span className="pill pill--accent">{doc.topicTitle}</span>}
            <span className={`pill ${status.cls}`}>{status.label}</span>
          </div>
          <p className="small muted">Originaldatei: {doc.originalName} · hochgeladen am {new Date(doc.createdAt).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" })}</p>
        </div>
        <div className="subject-hero__actions">
          <a href={fileUrl} target="_blank" rel="noopener" className="btn btn--ghost"><Icon name="external" size={18} />Öffnen</a>
          <a href={`${fileUrl}?download=1`} className="btn btn--ghost"><Icon name="download" size={18} />Herunterladen</a>
          {doc.textStatus === "extracted" && (
            <Link href={`/lernen/${doc.subjectId}?grundlage=d:${doc.id}`} className="btn btn--ghost"><Icon name="book" size={18} />Daraus lernen</Link>
          )}
        </div>
      </header>

      <div className="doc-layout">
        <section className="section">
          <h2 className="h2">Vorschau</h2>
          <div className="card doc-preview">
            {doc.kind === "pdf" && (
              <>
                <iframe src={fileUrl} title={`Vorschau: ${doc.title}`} />
                <p className="small muted doc-preview__hint">Auf dem iPad zeigt die Vorschau evtl. nur die erste Seite – „Öffnen“ zeigt das ganze Dokument.</p>
              </>
            )}
            {doc.kind === "image" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={fileUrl} alt={doc.title} />
            )}
            {doc.kind !== "pdf" && doc.kind !== "image" && (
              <p className="muted">Für {KIND_LABELS[doc.kind]}-Dateien gibt es keine eingebettete Vorschau. Über „Öffnen“ bzw. „Herunterladen“ öffnest du die Originaldatei; den erkannten Text siehst du unten.</p>
            )}
          </div>

          <h2 className="h2">Erkannter Text</h2>
          <p className="small muted note">Das ist der Text, auf den sich Claude später bei Antworten stützt – mit Quellenangabe „{doc.title}, {unit} …“.</p>
          {doc.textNote && <p className="notice notice--warn">{doc.textNote}</p>}
          {pages.length === 0 ? (
            <p className="card muted">Kein Text vorhanden.</p>
          ) : (
            <div className="card page-texts">
              {pages.map((p) => (
                <article key={p.page} className="page-text" id={`seite-${p.page}`}>
                  {doc.pageCount !== null && <h3 className="page-text__label">{unit} {p.page}</h3>}
                  <p>{p.text}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className="section">
          <h2 className="h2">Zuordnung</h2>
          <div className="card">
            <DocumentEditForm doc={{ id: doc.id, title: doc.title, subjectId: doc.subjectId, topicId: doc.topicId }} subjects={subjectOptions} />
          </div>
          <form action={deleteDocumentAction}>
            <input type="hidden" name="id" value={doc.id} />
            <ConfirmSubmit className="btn btn--danger" message={`„${doc.title}“ endgültig löschen? Datei und erkannter Text werden entfernt.`}>
              <Icon name="trash" size={18} />Dokument löschen
            </ConfirmSubmit>
          </form>
        </aside>
      </div>
    </div>
  );
}
