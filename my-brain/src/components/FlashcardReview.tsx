"use client";

import Link from "next/link";
import { useState } from "react";
import { reviewCardAction } from "@/lib/actions/learn";
import type { Flashcard } from "@/lib/repositories/learn";
import { CardSourceLine } from "./CardSourceLine";
import { Icon } from "./Icon";

/** Wiederholung fälliger Karten. Nicht gewusste Karten kommen am Ende der Runde noch einmal. */
export function FlashcardReview({ cards, backHref }: { cards: Flashcard[]; backHref: string }) {
  // Startliste festhalten: Nach jeder Bewertung lädt die Seite neu und `cards` enthält dann nur noch Fälliges.
  const [initial] = useState(cards.length);
  const [queue, setQueue] = useState(cards);
  const [shown, setShown] = useState(false);
  const [stats, setStats] = useState({ known: 0, unknown: 0 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const card = queue[0];

  async function rate(known: boolean) {
    if (!card || saving) return;
    setSaving(true); setError(null);
    try {
      await reviewCardAction(card.id, known);
      setStats((s) => (known ? { ...s, known: s.known + 1 } : { ...s, unknown: s.unknown + 1 }));
      setQueue((q) => (known ? q.slice(1) : [...q.slice(1), { ...q[0], box: 1 }]));
      setShown(false);
    } catch {
      setError("Konnte nicht gespeichert werden. Bitte erneut versuchen.");
    }
    setSaving(false);
  }

  if (!card) {
    return (
      <div className="card empty">
        <Icon name="check" size={32} />
        <h2 className="h3">{initial === 0 ? "Heute ist nichts fällig" : "Runde geschafft!"}</h2>
        {initial > 0 && <p className="muted">{stats.known} gewusst · {stats.unknown}× nicht gewusst – Nicht Gewusstes wurde in dieser Runde gleich wiederholt.</p>}
        <Link href={backHref} className="btn btn--primary">Zurück</Link>
      </div>
    );
  }
  return (
    <div className="review">
      <p className="small muted review__progress">Noch {queue.length} {queue.length === 1 ? "Karte" : "Karten"} · Fach {card.box} von 5{card.topicTitle ? ` · ${card.topicTitle}` : ""}</p>
      <div className={`flashcard${shown ? " flashcard--shown" : ""}`}>
        <p className="flashcard__label">Frage</p>
        <p className="flashcard__front">{card.front}</p>
        {shown && (
          <>
            <hr />
            <p className="flashcard__label">Antwort{card.general && <span className="origin-tag origin-tag--general">Allgemeinwissen</span>}</p>
            <p className="flashcard__back">{card.back}</p>
            <CardSourceLine source={card.source} />
          </>
        )}
      </div>
      {error && <p className="notice notice--warn">{error}</p>}
      {!shown ? (
        <button type="button" className="btn btn--primary btn--block" onClick={() => setShown(true)}>Antwort zeigen</button>
      ) : (
        <div className="review__rate">
          <button type="button" className="btn btn--danger" onClick={() => rate(false)} disabled={saving}><Icon name="x" size={18} />Nicht gewusst</button>
          <button type="button" className="btn btn--primary" onClick={() => rate(true)} disabled={saving}><Icon name="check" size={18} />Gewusst</button>
        </div>
      )}
    </div>
  );
}
