import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { authConfig, isLoggedIn } from "@/lib/auth/session";
import { LoginForm } from "./LoginForm";

// Persönliche Daten: immer pro Anfrage rendern, nie zwischenspeichern.
export const dynamic = "force-dynamic";

export const metadata = { title: "Anmelden" };

export default async function LoginPage() {
  if (await isLoggedIn()) redirect("/");
  const cfg = authConfig();
  return (
    <div className="center-page">
      <div className="card narrow login">
        <div className="login__logo" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="56" height="56"><rect width="64" height="64" rx="16" fill="var(--accent)" /><g fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" transform="translate(12 12) scale(1.6667)"><path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V6a3 3 0 0 0-3-2zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1" /></g></svg>
        </div>
        <h1 className="h2">MY BRAIN</h1>
        <p className="muted">Dein digitales Gehirn für Oberstufe und Abitur.</p>
        {cfg.ready ? (
          <LoginForm />
        ) : (
          <div className="notice notice--warn" role="alert">
            <strong>Login noch nicht eingerichtet.</strong>
            <p>
              Auf dem Server fehlen {!cfg.passwordSet && <code>APP_PASSWORD</code>}
              {!cfg.passwordSet && !cfg.secretSet && " und "}
              {!cfg.secretSet && <code>AUTH_SECRET</code>} (mind. 32 Zeichen). Siehe <code>.env.example</code>.
            </p>
            {!cfg.secretSet && (
              <p>
                Neu erzeugter Zufallswert für <code>AUTH_SECRET</code> (bei jedem Laden ein anderer, wird nirgends gespeichert):
                <br />
                <code className="secret-suggestion">{randomBytes(36).toString("base64url")}</code>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
