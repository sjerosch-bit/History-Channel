import type { MonthSpend } from "@/lib/ai/budget";
import { formatUsd } from "@/lib/ai/models";

export function BudgetMeter({ spend }: { spend: MonthSpend }) {
  const pct = spend.budget > 0 ? Math.min(100, Math.round((spend.spent / spend.budget) * 100)) : 100;
  return (
    <div className="budget" title="Kosten der Claude-API in diesem Monat (Gemini im Gratis-Kontingent wird mit 0 $ gezählt)">
      <span className="small muted">Diesen Monat</span>
      <strong>{formatUsd(spend.spent)} <span className="muted">von {formatUsd(spend.budget)}</span></strong>
      <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${pct} % des Monatslimits verbraucht`}>
        <div className="progress__bar" style={{ width: `${pct}%`, background: pct >= 90 ? "var(--danger)" : pct >= 70 ? "var(--warn)" : undefined }} />
      </div>
    </div>
  );
}

export function SetupHint() {
  return (
    <section className="not-available" aria-label="KI ist noch nicht eingerichtet">
      <div className="not-available__head">
        <div>
          <h3>KI ist noch nicht eingerichtet</h3>
          <span className="pill pill--planned">API-Schlüssel fehlt</span>
        </div>
      </div>
      <p className="muted">
        Die Funktion ist eingebaut, braucht aber einen API-Schlüssel. <strong>Kostenlos:</strong> Google Gemini – Schlüssel in Google AI Studio
        (aistudio.google.com → „Get API key“) erstellen und als <code>GEMINI_API_KEY</code> eintragen. Im Gratis-Kontingent darf Google
        die Eingaben zur Verbesserung seiner Dienste verwenden; es gelten Tageslimits. <strong>Kostenpflichtig:</strong> Claude mit Guthaben
        der Anthropic Console als <code>ANTHROPIC_API_KEY</code>.
      </p>
      <p className="muted">
        Eintragen in der Server-Umgebung (lokal in <code>.env.local</code>, bei Vercel unter „Environment Variables“, danach neu deployen).
        Der Schlüssel bleibt auf dem Server und wird nie an den Browser geschickt.
      </p>
    </section>
  );
}
