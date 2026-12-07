# MY BRAIN 🧠

Persönliches KI-Lernsystem für Oberstufe und Abitur: Fächer, Themen und (ab Phase 2) Unterlagen an einem Ort,
später mit Claude als Lernpartner. **Grundprinzip:** Eigene Unterlagen haben Vorrang. Ergänzungen aus Allgemeinwissen
werden klar gekennzeichnet.

> **Stand: Phase 2** – Grundlage, Dashboard, Fächer, Themen, Login (Phase 1) sowie Unterlagen: Upload, Zuordnung zu Fach/Thema,
> Textauslese je Seite/Folie, Suche (Phase 2). Claude-Funktionen und Texterkennung für Scans/Fotos sind **noch nicht eingebaut**
> und in der App als „noch nicht verfügbar“ markiert.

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

Vorgesehen: **Vercel** (App) + **Turso** (SQLite-kompatible Datenbank) + **Cloudflare R2** (Dateien, 10 GB gratis).

1. Turso-Datenbank anlegen → URL (`libsql://…`) und Token notieren.
2. **R2 einrichten** (Cloudflare-Dashboard → R2):
   - Bucket anlegen, z. B. `my-brain` (nicht öffentlich machen).
   - *Manage R2 API Tokens* → Token mit **Object Read & Write**, nur für diesen Bucket → Access Key ID + Secret notieren.
   - Bucket → *Settings → CORS Policy* (nötig, weil der Browser direkt zu R2 hochlädt):
     ```json
     [{ "AllowedOrigins": ["https://DEINE-APP.vercel.app", "http://localhost:3000"],
        "AllowedMethods": ["PUT"], "AllowedHeaders": ["content-type"], "MaxAgeSeconds": 3600 }]
     ```
3. Projekt bei Vercel importieren, **Root Directory: `my-brain`**.
4. Umgebungsvariablen setzen: `APP_PASSWORD`, `AUTH_SECRET`, `DATABASE_URL`, `DATABASE_AUTH_TOKEN`,
   `STORAGE_DRIVER=r2`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`.
5. Deployen. Das Schema migriert sich beim ersten Zugriff selbst (alternativ `npm run db:migrate`).

**So läuft ein Upload:** Die App legt einen Datensatz an und erzeugt eine 15 Minuten gültige, signierte Upload-Adresse
(Größe und Dateityp sind mitsigniert). Der Browser lädt die Datei direkt zu R2 – an Vercels 4,5-MB-Grenze für Anfragen vorbei.
Danach prüft der Server Größe und Dateisignatur, liest den Text aus und schaltet das Dokument frei. Downloads laufen über
5 Minuten gültige, signierte Links – der Bucket bleibt privat.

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
| `python3 scripts/make-fixtures.py` | Testdateien (PDF, PPTX, DOCX, …) neu erzeugen |

## Architektur

```
src/
  app/                      Next.js App Router (Seiten = Server Components)
    login/                  Login (öffentlich)
    (app)/                  geschützter Bereich – Layout prüft die Sitzung
      page.tsx              Dashboard
      faecher/              Fächerverwaltung, neu, [id] (Fachseite), [id]/bearbeiten
      einstellungen/        Name, Abiturdatum, Systemstatus, Funktionsumfang
      unterlagen/           alle Unterlagen + Volltextsuche
      dokumente/[id]/       Dokumentseite: Vorschau, erkannter Text je Seite, Zuordnung
    api/health/             technischer Statuscheck
    api/dokumente/[id]/     upload (nur lokaler Speicher) · datei (Ansehen/Download, nur mit Login)
  components/               UI-Bausteine (AppShell, Formulare, Icons, Platzhalter)
  lib/
    db/                     libSQL-Client + versionierte Migrationen
    repositories/           Datenzugriff (reine Funktionen, unit-getestet)
    actions/                Server Actions – prüfen IMMER zuerst die Sitzung
    auth/                   signiertes Sitzungs-Cookie (HMAC-SHA256), Passwortvergleich in konstanter Zeit
    validation.ts           Zod-Schemas für alle Eingaben
    storage/                Speicher-Adapter: lokal (data/uploads) und Cloudflare R2 (S3-API, signierte URLs)
    extract/                Textauslese: PDF (je Seite), PPTX (je Folie + Notizen), DOCX, TXT/MD; Signaturprüfung
    documents-catalog.ts    erlaubte Dateitypen, 50-MB-Grenze, Hinweise (z. B. Keynote → PDF exportieren)
    catalog.ts              Farben, Symbole, Halbjahre, Standardfächer
    features.ts             Register: was ist eingebaut, was geplant (steuert die Kennzeichnung in der UI)
```

**Leitlinien**
- Alle Daten und Geheimnisse bleiben auf dem Server. Der Claude-Schlüssel (`ANTHROPIC_API_KEY`) wird ab Phase 3
  ausschließlich in Server-Code gelesen; der E2E-Test prüft, dass kein Geheimnis im Frontend-Bundle landet.
- Schema-Änderungen nur als **neue** Migration am Ende von `lib/db/migrations.ts`.
- Neue Funktionen zuerst in `lib/features.ts` als `planned` eintragen → sie erscheinen automatisch als „noch nicht verfügbar“.

### Datenmodell Unterlagen
`documents` (Fach, optional Thema, Titel, Typ, Größe, Speicherort, Text-Status) und `document_pages` (Text je Seite/Folie).
Die Seitennummern sind die Grundlage für spätere Quellenangaben („Skript Weimar, S. 2“).

### Vorbereitet für spätere Phasen
- **Phase 3 – Claude:** Route Handler `app/api/ask` (nur Server), Suche in eigenen Unterlagen zuerst,
  Antwort mit Quellenangaben (Dokument + Seite) und getrennt markiertem Allgemeinwissen. Kostenbremse und Prompt-Caching geplant.
- **Phase 4 – Lernwerkzeuge:** Zusammenfassungen, Karteikarten, Abfragen.

## Datenschutz
Die App ist für eine Person gedacht (ein Passwort). `data/` und `.env*` sind von Git ausgeschlossen.
