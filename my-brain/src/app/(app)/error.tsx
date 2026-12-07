"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="page">
      <div className="card narrow">
        <h1 className="h2">Etwas ist schiefgelaufen</h1>
        <p className="muted">Die Aktion konnte nicht ausgeführt werden. Deine gespeicherten Daten sind nicht betroffen.</p>
        {error.digest && <p className="small muted">Fehler-ID: {error.digest}</p>}
        <button className="btn btn--primary" onClick={reset}>Erneut versuchen</button>
      </div>
    </div>
  );
}
