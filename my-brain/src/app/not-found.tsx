import Link from "next/link";

export default function NotFound() {
  return (
    <div className="center-page">
      <div className="card narrow">
        <h1 className="h2">Nicht gefunden</h1>
        <p className="muted">Diese Seite oder dieses Fach gibt es nicht (mehr).</p>
        <Link href="/" className="btn btn--primary">Zum Dashboard</Link>
      </div>
    </div>
  );
}
