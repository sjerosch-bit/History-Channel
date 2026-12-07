import type { ReactNode } from "react";
import { feature, phaseLabel } from "@/lib/features";
import { Icon } from "./Icon";

/** Deutlich markierter Platzhalter für Funktionen, die noch nicht eingebaut sind. */
export function NotAvailable({ featureKey, icon, children }: { featureKey: string; icon: string; children?: ReactNode }) {
  const f = feature(featureKey);
  return (
    <section className="not-available" aria-label={`${f.title} – noch nicht verfügbar`}>
      <div className="not-available__head">
        <span className="not-available__icon"><Icon name={icon} /></span>
        <div>
          <h3>{f.title}</h3>
          <span className="pill pill--planned">Noch nicht verfügbar · geplant für {phaseLabel(f)}</span>
        </div>
      </div>
      <p className="muted">{f.description}</p>
      {children}
    </section>
  );
}
