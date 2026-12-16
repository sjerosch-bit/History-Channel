# MY BRAIN 🧠

Persönliches KI-Lernsystem für Oberstufe und Abitur: Fächer, Themen und Unterlagen an einem Ort,
mit Claude als Lernpartner. **Grundprinzip:** Eigene Unterlagen haben Vorrang. Ergänzungen aus Allgemeinwissen
werden klar gekennzeichnet.

> **Stand: Phase 4** – Grundlage, Dashboard, Fächer, Themen, Login (Phase 1), Unterlagen mit Upload, Textauslese und Suche
> (Phase 2), **„Fragen“: Claude antwortet aus den eigenen Unterlagen mit Quellenangabe** (Phase 3) – automatische
> Modellwahl Haiku/Sonnet/Opus mit Übersteuern, Monatslimit (Standard 10 $) – und **„Lernen“**: Lernzettel, Karteikarten
> mit Lernkartei und Abfragen aus den Unterlagen (Phase 4). Texterkennung für Scans/Fotos (OCR) ist
> **noch nicht eingebaut** („später“) und in der App so markiert.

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

**Empfohlen: nur ein Vercel-Konto.** App, Datenbank (Turso über den Vercel Marketplace) und Dateien (Vercel Blob, **privat**)
werden alle im Vercel-Projekt verbunden. Funktioniert auch komplett vom iPad aus.

1. Bei vercel.com mit GitHub anmelden → *Add New → Project* → dieses Repo importieren, **Root Directory: `my-brain`**.
2. Umgebungsvariablen: `APP_PASSWORD` (dein Login-Passwort), `AUTH_SECRET` (mind. 32 zufällige Zeichen – die Login-Seite
   zeigt einen frisch erzeugten Wert an, solange keiner gesetzt ist), `ANTHROPIC_API_KEY` (optional, für Fragen/Lernen).
3. Projekt → *Storage* → **Blob** → Store anlegen, Zugriff **Private** → mit dem Projekt verbinden.
   Vercel setzt `BLOB_STORE_ID` (Anmeldung automatisch per OIDC) oder bei älteren Stores `BLOB_READ_WRITE_TOKEN`;
   die App wählt dann automatisch Vercel Blob. Beim OIDC-Weg holt der Browser die signierte Upload-Adresse über
   `/api/dokumente/<id>/blob-upload` (nur mit Login, nur für genau diese Datei).
4. Projekt → *Storage* → **Turso** (Marketplace) → Datenbank anlegen → verbinden.
   Vercel setzt `TURSO_DATABASE_URL` und `TURSO_AUTH_TOKEN`; die App erkennt beide.
5. *Deployments* → neu bereitstellen (*Redeploy*), damit die neuen Variablen greifen. Das Schema migriert sich beim ersten Zugriff selbst.

**So läuft ein Upload (Blob):** Die App legt einen Datensatz an und erzeugt ein 15 Minuten gültiges Client-Token, das nur
genau diesen Dateipfad, diesen Dateityp und diese Größe erlaubt. Der Browser lädt die Datei direkt in den privaten Blob-Speicher –
an Vercels 4,5-MB-Grenze für Anfragen vorbei. Danach prüft der Server Größe und Dateisignatur, liest den Text aus und schaltet das
Dokument frei. Dateien haben keine öffentliche Adresse: Ansehen/Herunterladen geht nur nach Login über einen 5 Minuten gültigen,
signierten Link. (Beim Herunterladen von Blob trägt die Datei den bereinigten Speichernamen, Umlaute werden dabei ersetzt.)

### Alternative: Cloudflare R2 + eigenes Turso-Konto

1. Turso-Datenbank anlegen → `DATABASE_URL` (`libsql://…`) und `DATABASE_AUTH_TOKEN`.
2. **R2 einrichten** (Cloudflare-Dashboard → R2):
   - Bucket anlegen, z. B. `my-brain` (nicht öffentlich machen).
   - *Manage R2 API Tokens* → Token mit **Object Read & Write**, nur für diesen Bucket → Access Key ID + Secret notieren.
   - Bucket → *Settings → CORS Policy* (nötig, weil der Browser direkt zu R2 hochlädt):
     ```json
     [{ "AllowedOrigins": ["https://DEINE-APP.vercel.app", "http://localhost:3000"],
        "AllowedMethods": ["PUT"], "AllowedHeaders": ["content-type"], "MaxAgeSeconds": 3600 }]
     ```
3. Bei Vercel zusätzlich setzen: `STORAGE_DRIVER=r2`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`.

Speicherwahl: `STORAGE_DRIVER` (`local` | `r2` | `blob`) gewinnt; sonst automatisch R2 (wenn `R2_BUCKET` gesetzt), dann Blob
(wenn `BLOB_STORE_ID` oder `BLOB_READ_WRITE_TOKEN` gesetzt), sonst lokal. Jedes Dokument merkt sich, in welchem Speicher es liegt.

Das Session-Cookie wird hinter HTTPS automatisch als `Secure` gesetzt.

### Claude einrichten (Phase 3)
1. Auf **console.anthropic.com** anmelden (eigenes Konto, getrennt vom Claude-Pro-Abo) → *Billing*: Guthaben aufladen
   (Prepaid, z. B. 10 $; *Auto-Reload* aus lassen) → optional unter *Limits* ein Ausgabenlimit setzen.
2. *API Keys* → *Create Key* → Schlüssel kopieren und **nur** als `ANTHROPIC_API_KEY` in `.env.local` bzw. bei Vercel
   eintragen (nie ins Frontend, nie in Git). App neu starten / neu deployen.
3. In MY BRAIN unter *Einstellungen → Claude: Kosten und Monatslimit* das Limit prüfen (Standard 10 $).

### Kostenlos: Google Gemini statt Claude
1. Auf **aistudio.google.com** mit einem Google-Konto anmelden → *Get API key* → *Create API key* (keine Kreditkarte nötig).
2. Schlüssel **nur** als `GEMINI_API_KEY` in `.env.local` bzw. bei Vercel eintragen → neu deployen.
3. Ist nur `GEMINI_API_KEY` gesetzt, nutzen Fragen und Lernen Gemini; sind beide gesetzt, gewinnt Claude, außer `AI_PROVIDER=gemini`.

Unterschiede zu Claude: Gemini hat keine Dokument-Belege der API. Die Unterlagen gehen als „[Quelle n]“ in den Text, das Modell
setzt `[n]` hinter belegte Sätze, und MY BRAIN macht daraus die Quellenangaben (Dokument + Seite, **ohne** wörtliches Zitat).
Kein Modellwähler, kein Router (Suchbegriffe kommen direkt aus der Frage), Kosten 0 $. Im Gratis-Kontingent darf Google die
Eingaben zur Verbesserung seiner Produkte verwenden; es gelten Minuten- und Tageslimits (Fehlermeldung „Kontingent ausgeschöpft“).
Modell mit `GEMINI_MODEL` änderbar (Standard `gemini-flash-latest`). Tests laufen gegen einen lokalen Mock (`GEMINI_BASE_URL`).

**So entsteht eine Antwort:** Haiku ordnet die Frage ein (ganz einfach / einfach / anspruchsvoll) und liefert Suchbegriffe.
Die Volltextsuche (SQLite FTS5, BM25) holt bis zu 8 passende Seiten/Folien (max. 60 000 Zeichen, lange Texte als Ausschnitt).
Diese gehen als Dokumente mit aktivierten **Citations** an das gewählte Modell; die Belege (Dokument, Seite, wörtliches Zitat)
kommen von der API selbst, nicht aus dem Fließtext. Ergänzungen aus Allgemeinwissen beginnen mit „[Allgemeinwissen]“ und
werden gelb markiert. Bei Sonnet und Opus ist das **serverseitige Ausweichen** aktiv (`fallbacks: "default"`): lehnt das Modell
eine Frage ab, antwortet ein Ausweichmodell von Anthropic; dessen Preis wird angerechnet.

**Kostenbremse:** Jede Anfrage wird mit Token-Zahlen und Preis protokolliert (`api_usage`). Eine Frage wird nur gestellt,
wenn das Restbudget des Monats auch den ungünstigsten Fall (volle 16 000 Ausgabe-Tokens) deckt.

## Befehle

| Befehl | Zweck |
|---|---|
| `npm run dev` | Entwicklungsserver |
| `npm run build` / `npm start` | Produktions-Build / -Server |
| `npm run lint` | TypeScript-Prüfung |
| `npm test` | Unit-Tests (Repositories, Auth, Validierung, Datum, Unterlagen, Claude-Logik) |
| `npm run build && npm run test:e2e` | Browser-Test aller Funktionen inkl. iPad/Desktop/Smartphone; Claude gegen eine nachgebaute API (keine Kosten) |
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
      fragen/               Frage stellen, Gesprächsliste · [id] Gespräch mit Rückfragen
      lernen/               Übersicht · [fachId] Erstellen + Karten · [fachId]/wiederholen · lernzettel/[id] · abfrage/[id]
    api/health/             technischer Statuscheck
    api/fragen/             Frage → Antwort als NDJSON-Strom (nur mit Login, Schlüssel nur hier)
    api/lernen/             Lernzettel (NDJSON-Strom), Karteikarten und Abfragen (strukturierte Ausgabe, JSON)
    api/dokumente/[id]/     upload (nur lokaler Speicher) · datei (Ansehen/Download, nur mit Login)
  components/               UI-Bausteine (AppShell, Formulare, Icons, Platzhalter)
  lib/
    db/                     libSQL-Client + versionierte Migrationen
    repositories/           Datenzugriff (reine Funktionen, unit-getestet)
    actions/                Server Actions – prüfen IMMER zuerst die Sitzung
    auth/                   signiertes Sitzungs-Cookie (HMAC-SHA256), Passwortvergleich in konstanter Zeit
    validation.ts           Zod-Schemas für alle Eingaben
    storage/                Speicher-Adapter: lokal (data/uploads), Vercel Blob (privat) und Cloudflare R2 (S3-API, signierte URLs)
    extract/                Textauslese: PDF (je Seite), PPTX (je Folie + Notizen), DOCX, TXT/MD; Signaturprüfung
    documents-catalog.ts    erlaubte Dateitypen, 50-MB-Grenze, Hinweise (z. B. Keynote → PDF exportieren)
    catalog.ts              Farben, Symbole, Halbjahre, Standardfächer
    ai/                     Claude: models (Stufen, Preise), router (Einordnung mit Haiku), retrieval (FTS5-Suche),
                            answer (Anfrage mit Citations, Streaming), budget (Monatslimit), format (Antwortformat, Markdown)
    learn/                  material (Seiten je Dokument/Thema/Fach), generate (Lernzettel, Karten, Abfragen), leitner (Lernkartei)
    features.ts             Register: was ist eingebaut, was geplant (steuert die Kennzeichnung in der UI)
```

**Leitlinien**
- Alle Daten und Geheimnisse bleiben auf dem Server. Der Claude-Schlüssel (`ANTHROPIC_API_KEY`) wird
  ausschließlich in Server-Code gelesen (`lib/ai/client.ts`, `server-only`); der E2E-Test prüft, dass kein Geheimnis im Frontend-Bundle landet.
- Schema-Änderungen nur als **neue** Migration am Ende von `lib/db/migrations.ts`.
- Neue Funktionen zuerst in `lib/features.ts` als `planned` eintragen → sie erscheinen automatisch als „noch nicht verfügbar“.

### Datenmodell Unterlagen
`documents` (Fach, optional Thema, Titel, Typ, Größe, Speicherort, Text-Status) und `document_pages` (Text je Seite/Folie).
Die Seitennummern sind die Grundlage der Quellenangaben („Skript Weimar – Seite 2“). `page_index` ist ein FTS5-Volltextindex
über dieselben Seiten und wird beim Hochladen und Löschen mitgeführt.

### Datenmodell Fragen
`conversations` (optional auf ein Fach beschränkt), `messages` (Frage bzw. Antwort mit Belegen als JSON, Modell, Stufe, Kosten),
`api_usage` (jeder API-Aufruf mit Tokens und Kosten, Grundlage des Monatslimits). Einstellung `monthly_budget_usd`.

### Datenmodell Lernen
`summaries` (Lernzettel, Format wie Antworten), `flashcards` (Vorder-/Rückseite, Quelle mit Zitat und Prüfvermerk,
Fach 1–5 der Lernkartei, nächstes Fälligkeitsdatum), `quizzes` + `quiz_attempts` (Fragen als JSON, Ergebnisse).
Karteikarten und Abfragen nutzen strukturierte Ausgaben (die keine Citations erlauben): Claude nennt Quellennummer und
Zitat, der Server prüft das Zitat wörtlich gegen die Quelle und markiert Abweichungen als „Zitat ungeprüft“.
Lernkartei: gewusst → nächstes Fach (Pausen 1, 2, 5, 10, 21 Tage), nicht gewusst → Fach 1, in derselben Runde noch einmal.

### Später
- **Texterkennung (OCR)** für Scans und Fotos – vorgemerkt, noch nicht eingebaut.

## Datenschutz
Die App ist für eine Person gedacht (ein Passwort). `data/` und `.env*` sind von Git ausgeschlossen.
