import { Icon } from "@/components/Icon";
import { SettingsForm } from "@/components/SettingsForm";
import { BudgetForm } from "@/components/BudgetForm";
import { aiConfigured } from "@/lib/ai/client";
import { PROVIDER_LABEL, aiProvider } from "@/lib/ai/provider";
import { geminiModel } from "@/lib/ai/gemini";
import { getDefaultModel, monthSpend } from "@/lib/ai/budget";
import { DefaultModelForm } from "@/components/BudgetForm";
import { TIERS, formatUsd, modelName } from "@/lib/ai/models";
import { logoutAction } from "@/lib/actions/auth";
import { getDb, databaseMode } from "@/lib/db/client";
import { FEATURES, phaseLabel } from "@/lib/features";
import { getSettings } from "@/lib/repositories/settings";
import { documentStats } from "@/lib/repositories/documents";
import { formatBytes } from "@/lib/documents-catalog";
import { storageStatus } from "@/lib/storage";

export const metadata = { title: "Einstellungen" };

export default async function SettingsPage() {
  const db = await getDb();
  const [settings, docStats, spend, defaultModel] = await Promise.all([getSettings(db), documentStats(db), monthSpend(db), getDefaultModel(db)]);
  const storage = storageStatus();
  const mode = databaseMode();
  // Nur prüfen, ob ein Schlüssel hinterlegt ist – es findet kein API-Aufruf statt (keine Kosten).
  const claudeKeySet = Boolean(process.env.ANTHROPIC_API_KEY?.trim());
  const geminiKeySet = Boolean(process.env.GEMINI_API_KEY?.trim());
  const provider = aiConfigured() ? aiProvider() : null;
  const monthLabel = new Date(`${spend.month}-15T12:00:00Z`).toLocaleDateString("de-DE", { month: "long", year: "numeric" });

  return (
    <div className="page page--narrow">
      <header className="page-head">
        <div>
          <p className="eyebrow">MY BRAIN</p>
          <h1 className="h1">Einstellungen</h1>
        </div>
      </header>

      <SettingsForm settings={settings} />

      <section className="card form" id="kosten">
        <h2 className="h3">Claude: Kosten und Monatslimit</h2>
        <p className="small muted">
          Abgerechnet wird über dein Guthaben in der Anthropic Console (getrennt vom Claude-Pro-Abo). MY BRAIN zählt jede Anfrage mit und stellt keine neue Frage,
          wenn das Limit erreicht ist oder eine Antwort es im ungünstigsten Fall überschreiten könnte. Die Beträge sind aus den Token-Zahlen berechnet; maßgeblich ist die Abrechnung in der Console.
        </p>
        <div className="stats stats--compact">
          <div className="stat"><span className="stat__label">{monthLabel}</span><span className="stat__value">{formatUsd(spend.spent)}</span></div>
          <div className="stat"><span className="stat__label">Noch verfügbar</span><span className="stat__value">{formatUsd(spend.remaining)}</span></div>
          <div className="stat"><span className="stat__label">Antworten</span><span className="stat__value">{spend.requests}</span></div>
        </div>
        {spend.byModel.length > 0 && (
          <ul className="list status-list">
            {spend.byModel.map((m) => (
              <li key={m.model} className="list-row list-row--static">
                <span className="list-row__text"><span>{modelName(m.model)}</span><span className="small muted">{m.requests} {m.requests === 1 ? "Aufruf" : "Aufrufe"}</span></span>
                <span>{formatUsd(m.cost)}</span>
              </li>
            ))}
          </ul>
        )}
        <BudgetForm budget={spend.budget} />
        <DefaultModelForm value={defaultModel} />
        <p className="small muted">
          Automatische Modellwahl: {TIERS.easy.name} für ganz einfache, {TIERS.simple.name} für wirklich einfache, {TIERS.complex.name} für alle anderen Fragen (im Zweifel {TIERS.complex.name}).
          Die Einordnung selbst übernimmt {TIERS.easy.name} (Bruchteile eines Cents je Frage). Lehnt Opus oder Sonnet eine Frage ab, beantwortet sie automatisch ein Ausweichmodell von Anthropic.
        </p>
      </section>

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
            <span className="list-row__text">
              <span>Aktive KI</span>
              <span className="small muted">{provider ? `${PROVIDER_LABEL[provider]}${provider === "gemini" ? ` (${geminiModel()}, Gratis-Kontingent – Google darf Eingaben verwenden, Tageslimits)` : ""}` : "Keine – GEMINI_API_KEY oder ANTHROPIC_API_KEY fehlt"}. Sind beide Schlüssel gesetzt, wählt AI_PROVIDER (gemini oder anthropic); sonst Claude.</span>
            </span>
            <span className={`pill ${provider ? "pill--done" : "pill--planned"}`}>{provider ? PROVIDER_LABEL[provider] : "Nicht eingerichtet"}</span>
          </li>
          <li className="list-row list-row--static">
            <span className="list-row__text"><span>Google Gemini</span><span className="small muted">Kostenlos (Gratis-Kontingent). Schlüssel nur auf dem Server (GEMINI_API_KEY). Geprüft wird nur, ob er gesetzt ist.</span></span>
            <span className={`pill ${geminiKeySet ? "pill--done" : "pill--planned"}`}>{geminiKeySet ? "Schlüssel hinterlegt" : "Nicht eingerichtet"}</span>
          </li>
          <li className="list-row list-row--static">
            <span className="list-row__text"><span>Claude API</span><span className="small muted">Schlüssel liegt nur auf dem Server (ANTHROPIC_API_KEY). Geprüft wird nur, ob er gesetzt ist – ohne API-Aufruf.</span></span>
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
                {f.status === "available" ? "Verfügbar" : `Geplant · ${phaseLabel(f)}`}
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
