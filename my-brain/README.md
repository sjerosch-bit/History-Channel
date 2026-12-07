# MY BRAIN 🧠

Persönliches KI-Lernsystem für Oberstufe und Abitur: Fächer, Themen und (ab Phase 2) Unterlagen an einem Ort,
später mit Claude als Lernpartner. **Grundprinzip:** Eigene Unterlagen haben Vorrang. Ergänzungen aus Allgemeinwissen
werden klar gekennzeichnet.

> **Stand: Phase 1** – Grundlage, Dashboard, Fächerverwaltung, Fachseiten, Navigation, Login.
> Upload und Claude-Funktionen sind **noch nicht eingebaut** und in der App überall als „noch nicht verfügbar“ markiert.

## Schnellstart (lokal)

```bash
cd my-brain
npm install
cp .env.example .env.local      # APP_PASSWORD und AUTH_SECRET eintragen
#   AUTH_SECRET erzeugen:  openssl rand -base64 48
npm run dev                     # http://localhost:3000
```

Die Datenbank (`data/mybrain.db`) wird beim ersten Aufruf automatisch angelegt und migriert.
**Auf dem iPad im WLAN testen:** `npm run dev -- -H 0.0.0.0`, dann `http://<IP-des-Rechners>:3000` öffnen.
In Safari über „Teilen → Zum Home-Bildschirm“ lässt sich die App wie eine native App starten.

## Cloud-Hosting (kostenlos möglich)

Vorgesehen: **Vercel** (App) + **Turso** (SQLite-kompatible Datenbank, Free-Tier).

1. Turso-Datenbank anlegen → URL (`libsql://…`) und Token notieren.
2. Projekt bei Vercel importieren, **Root Directory: `my-brain`**.
3. Umgebungsvariablen setzen: `APP_PASSWORD`, `AUTH_SECRET`, `DATABASE_URL`, `DATABASE_AUTH_TOKEN`.
4. Deployen. Das Schema migriert sich beim ersten Zugriff selbst (alternativ `npm run db:migrate`).

Das Session-Cookie wird hinter HTTPS automatisch als `Secure` gesetzt.

## Befehle

| Befehl | Zweck |
|---|---|
| `npm run dev` | Entwicklungsserver |
| `npm run build` / `npm start` | Produktions-Build / -Server |
| `npm run lint` | TypeScript-Prüfung |
| `npm test` | Unit-Tests (Repositories, Auth, Validierung, Datum) |
| `npm run build && npm run test:e2e` | Browser-Test aller Phase-1-Funktionen inkl. iPad/Desktop/Smartphone |
| `npm run db:migrate` | Schema manuell migrieren |

## Architektur

```
src/
  app/                      Next.js App Router (Seiten = Server Components)
    login/                  Login (öffentlich)
    (app)/                  geschützter Bereich – Layout prüft die Sitzung
      page.tsx              Dashboard
      faecher/              Fächerverwaltung, neu, [id] (Fachseite), [id]/bearbeiten
      einstellungen/        Name, Abiturdatum, Systemstatus, Funktionsumfang
    api/health/             technischer Statuscheck
  components/               UI-Bausteine (AppShell, Formulare, Icons, Platzhalter)
  lib/
    db/                     libSQL-Client + versionierte Migrationen
    repositories/           Datenzugriff (reine Funktionen, unit-getestet)
    actions/                Server Actions – prüfen IMMER zuerst die Sitzung
    auth/                   signiertes Sitzungs-Cookie (HMAC-SHA256), Passwortvergleich in konstanter Zeit
    validation.ts           Zod-Schemas für alle Eingaben
    catalog.ts              Farben, Symbole, Halbjahre, Standardfächer
    features.ts             Register: was ist eingebaut, was geplant (steuert die Kennzeichnung in der UI)
```

**Leitlinien**
- Alle Daten und Geheimnisse bleiben auf dem Server. Der Claude-Schlüssel (`ANTHROPIC_API_KEY`) wird ab Phase 3
  ausschließlich in Server-Code gelesen; der E2E-Test prüft, dass kein Geheimnis im Frontend-Bundle landet.
- Schema-Änderungen nur als **neue** Migration am Ende von `lib/db/migrations.ts`.
- Neue Funktionen zuerst in `lib/features.ts` als `planned` eintragen → sie erscheinen automatisch als „noch nicht verfügbar“.

### Vorbereitet für spätere Phasen
- **Phase 2 – Dokumente:** neue Tabelle `documents` (Fach, Thema, Dateityp, Speicherort, extrahierter Text) +
  Speicher-Adapter (lokal: `data/uploads`, Cloud: z. B. Vercel Blob). *Speicher-Wahl wird vorher mit dir abgestimmt.*
- **Phase 3 – Claude:** Route Handler `app/api/ask` (nur Server), Suche in eigenen Unterlagen zuerst,
  Antwort mit Quellenangaben (Dokument + Seite) und getrennt markiertem Allgemeinwissen. Kostenbremse und Prompt-Caching geplant.
- **Phase 4 – Lernwerkzeuge:** Zusammenfassungen, Karteikarten, Abfragen.

## Datenschutz
Die App ist für eine Person gedacht (ein Passwort). `data/` und `.env*` sind von Git ausgeschlossen.
