import { DocumentRow } from "@/components/DocumentList";
import { Icon } from "@/components/Icon";
import { getDb } from "@/lib/db/client";
import { documentStats, searchDocuments } from "@/lib/repositories/documents";
import { listSubjects } from "@/lib/repositories/subjects";
import { formatBytes } from "@/lib/documents-catalog";

export const metadata = { title: "Unterlagen" };

export default async function DocumentsPage({ searchParams }: { searchParams: Promise<{ q?: string; fach?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const fach = sp.fach ?? "";
  const db = await getDb();
  const [subjects, hits, stats] = await Promise.all([listSubjects(db), searchDocuments(db, { query: q, subjectId: fach || undefined }), documentStats(db)]);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{stats.count} Dokumente · {formatBytes(stats.bytes)} · {stats.withText} mit Text</p>
          <h1 className="h1">Unterlagen</h1>
        </div>
      </header>

      <form className="card search-bar" role="search">
        <label className="field search-bar__q">
          <span className="sr-only">Suchbegriff</span>
          <input type="search" name="q" defaultValue={q} placeholder="In Titeln und Texten suchen …" enterKeyHint="search" />
        </label>
        <label className="field">
          <span className="sr-only">Fach</span>
          <select name="fach" defaultValue={fach}>
            <option value="">Alle Fächer</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <button type="submit" className="btn btn--primary"><Icon name="search" size={18} />Suchen</button>
      </form>

      {hits.length === 0 ? (
        <div className="card empty">
          <Icon name="folder" size={32} />
          <h2 className="h3">{q || fach ? "Keine Treffer" : "Noch keine Unterlagen"}</h2>
          <p className="muted">{q || fach ? "Versuche einen anderen Suchbegriff." : "Lade Dokumente auf der Seite eines Fachs hoch."}</p>
        </div>
      ) : (
        <section className="section">
          {q && <p className="small muted">{hits.length} {hits.length === 1 ? "Treffer" : "Treffer"} für „{q}“</p>}
          <ul className="card list">
            {hits.map((h) => <DocumentRow key={h.id} d={h} showSubject snippet={h.snippet} matchPage={h.matchPage} />)}
          </ul>
        </section>
      )}
    </div>
  );
}
