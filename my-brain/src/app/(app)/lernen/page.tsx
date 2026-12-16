import Link from "next/link";
import { Icon } from "@/components/Icon";
import { SubjectBadge } from "@/components/SubjectBadge";
import { getDb } from "@/lib/db/client";
import { todayIso } from "@/lib/dates";
import { learnStats } from "@/lib/repositories/learn";
import { listSubjects } from "@/lib/repositories/subjects";

export const metadata = { title: "Lernen" };

export default async function LearnOverview() {
  const db = await getDb();
  const [subjects, stats] = await Promise.all([listSubjects(db), learnStats(db, todayIso())]);
  const active = subjects.filter((s) => !s.archived);
  const totalDue = active.reduce((n, s) => n + (stats.get(s.id)?.due ?? 0), 0);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{totalDue > 0 ? `Heute fällig: ${totalDue} ${totalDue === 1 ? "Karte" : "Karten"}` : "Heute ist keine Karte fällig"}</p>
          <h1 className="h1">Lernen</h1>
        </div>
      </header>
      <p className="muted page-intro">Lernzettel, Karteikarten und Abfragen – erstellt aus deinen Unterlagen, mit Quellen. Wiederholen kostet nichts; nur das Erstellen mit Claude (mit Gemini im Gratis-Kontingent kostenlos).</p>
      {active.length === 0 ? (
        <div className="card empty"><Icon name="grid" size={32} /><h2 className="h3">Noch keine Fächer</h2><Link href="/faecher" className="btn btn--primary">Fächer anlegen</Link></div>
      ) : (
        <div className="subject-grid">
          {active.map((s) => {
            const st = stats.get(s.id);
            return (
              <Link key={s.id} href={`/lernen/${s.id}`} className="card subject-card learn-card">
                <div className="subject-card__top">
                  <SubjectBadge color={s.color} icon={s.icon} size={40} />
                  {st && st.due > 0 && <span className="pill pill--accent">{st.due} fällig</span>}
                </div>
                <span className="subject-card__name">{s.name}</span>
                <span className="small muted">
                  {st?.cards ?? 0} Karten ({st?.mastered ?? 0} sicher) · {st?.summaries ?? 0} Lernzettel · {st?.quizzes ?? 0} Abfragen
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
