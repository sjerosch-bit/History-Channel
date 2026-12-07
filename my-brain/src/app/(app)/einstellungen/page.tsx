import { Icon } from "@/components/Icon";
import { SettingsForm } from "@/components/SettingsForm";
import { logoutAction } from "@/lib/actions/auth";
import { getDb, databaseMode } from "@/lib/db/client";
import { FEATURES } from "@/lib/features";
import { getSettings } from "@/lib/repositories/settings";
import { documentStats } from "@/lib/repositories/documents";
import { formatBytes } from "@/lib/documents-catalog";
import { storageStatus } from "@/lib/storage";

export const metadata = { title: "Einstellungen" };

export default async function SettingsPage() {
  const db = await getDb();
  const [settings, docStats] = await Promise.all([getSettings(db), documentStats(db)]);
  const storage = storageStatus();
  const mode = databaseMode();
  // Nur prüfen, ob ein Schlüssel hinterlegt ist – es findet kein API-Aufruf statt (keine Kosten).
  const claudeKeySet = !!process.env.ANTHROPIC_API_KEY;

  return (
    <div className="page page--narrow">
      <header className="page-head">
        <div>
          <p className="eyebrow">MY BRAIN</p>
          <h1 className="h1">Einstellungen</h1>
        </div>
      </header>

      <SettingsForm settings={settings} />

      <section className="card">
        <h2 className="h3">Systemstatus</h2>
        <ul className="list status-list">
          <li className="list-row list-row--static">
            <span className="list-row__text"><span>Datenspeicher</span><span className="small muted">{mode === "local-file" ? "Lokale SQLite-Datei (data/mybrain.db)" : "Cloud-Datenbank (libSQL/Turso)"}</span></span>
            <span className="pill pill--done">Verbunden</span>
          </li>
          <li className="list-row list-row--static">
            <span className="list-row__text">
              <span>Dateispeicher</span>
              <span className="small muted">{storage.label} · {docStats.count} Dateien, {formatBytes(docStats.bytes)}{!storage.ready && ` · ${storage.problem}`}</span>
            </span>
            <span className={`pill ${storage.ready ? "pill--done" : "pill--planned"}`}>{storage.ready ? "Bereit" : "Nicht eingerichtet"}</span>
          </li>
          <li className="list-row list-row--static">
            <span className="list-row__text"><span>Claude API</span><span className="small muted">Schlüssel liegt nur auf dem Server. Wird erst ab Phase 3 genutzt.</span></span>
            <span className={`pill ${claudeKeySet ? "pill--done" : "pill--planned"}`}>{claudeKeySet ? "Schlüssel hinterlegt" : "Nicht eingerichtet"}</span>
          </li>
        </ul>
      </section>

      <section className="card">
        <h2 className="h3">Funktionsumfang</h2>
        <ul className="list status-list">
          {FEATURES.map((f) => (
            <li key={f.key} className="list-row list-row--static">
              <span className="list-row__text"><span>{f.title}</span><span className="small muted">{f.description}</span></span>
              <span className={`pill ${f.status === "available" ? "pill--done" : "pill--planned"}`}>
                {f.status === "available" ? "Verfügbar" : `Geplant · Phase ${f.phase}`}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <form action={logoutAction}>
        <button type="submit" className="btn btn--ghost"><Icon name="logout" size={18} />Abmelden</button>
      </form>
    </div>
  );
}
