import { AppShell } from "@/components/AppShell";
import { requireSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { configOverview, relatedVariableNames, safeErrorMessage } from "@/lib/db/diagnose";
import { listSubjects } from "@/lib/repositories/subjects";

// Persönliche Daten: immer pro Anfrage rendern, nie zwischenspeichern.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  let subjects;
  try {
    subjects = await listSubjects(await getDb());
  } catch (e) {
    console.error("Datenbank nicht erreichbar:", e);
    return <SetupProblem message={safeErrorMessage(e)} />;
  }
  return (
    <AppShell subjects={subjects.map(({ id, name, color, icon }) => ({ id, name, color, icon }))}>
      {children}
    </AppShell>
  );
}

/** Statt „Server error“: verständliche Diagnose (nur nach Login sichtbar, ohne geheime Werte). */
function SetupProblem({ message }: { message: string }) {
  return (
    <div className="center-page">
      <div className="card narrow">
        <h1 className="h2">Datenbank nicht erreichbar</h1>
        <p className="muted">Die App läuft, kann aber ihre Datenbank nicht öffnen. Übersicht der Einstellungen (nur ob gesetzt, nie die Werte):</p>
        <ul className="setup-check">
          {configOverview().map((c) => (
            <li key={c.name}>
              <span aria-hidden="true">{c.set ? "✅" : "❌"}</span> <code>{c.name}</code>
              {c.note && <span className="small muted"> ({c.note})</span>}
            </li>
          ))}
        </ul>
        <p className="small muted">
          Gefundene Variablennamen zu Datenbank/Speicher: {relatedVariableNames().join(", ") || "keine"}
        </p>
        <div className="notice notice--warn" role="alert">
          <strong>Fehlermeldung:</strong>
          <p className="secret-suggestion">{message}</p>
        </div>
        <p className="small muted">Nach einer Änderung in Vercel: Deployments → ⋯ → Redeploy, dann diese Seite neu laden.</p>
      </div>
    </div>
  );
}
