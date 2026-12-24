# KLAUSURKOMPASS – Product Discovery & Bestandsaufnahme

**Stand:** 24. Dezember 2026 · **Grundlage:** Code von MY BRAIN (`my-brain/`, Branch `claude/peaceful-albattani-dtbljn`) und eine Web-Recherche vom selben Tag.

**So ist der Bericht zu lesen:**
- Belegte Fakten tragen eine Quelle (Liste in Abschnitt 8).
- Was ich selbst schätze oder annehme, ist mit **[Annahme]** markiert.
- Es gibt **keine** Nutzer-, Interview- oder Testergebnisse mit IB-Schülern. Alles dazu ist ein Plan, kein Ergebnis.
- Bei den Konkurrenzpreisen widersprechen sich die Quellen teils. Ich nenne Spannen. Vor jeder Entscheidung bitte die offiziellen Preisseiten prüfen.

---

## 0. Kurzfassung (das Wichtigste auf einer Seite)

1. **Technisch gibt es schon viel.** MY BRAIN deckt im Kern 3 der 5 geplanten Funktionen ab:
   - Smart Upload,
   - AI Study Assistant mit Quellen,
   - Flashcards und Quiz.

   Alles ist getestet (80 Unit-Tests, 52 Browser-Prüfungen, Stand 16.12.2026).
2. **Für ein Produkt mit vielen Nutzern fehlt das Fundament:**
   - Es gibt nur **einen** Nutzer mit **einem** Passwort. In der Datenbank hat keine Tabelle eine `user_id`.
   - Die Oberfläche ist komplett **deutsch** und auf das Abitur zugeschnitten (Leistungskurs, Prüfungsfach, Halbjahre).
   - Ein **Study Planner** fehlt.

   Das ist der Hauptumbau.
3. **Kostenloses Gemini scheidet für das kommerzielle Produkt aus:**
   - Im Gratis-Kontingent darf Google die Eingaben verwenden.
   - Die aktuellen Bedingungen (ab 23.03.2026) beschreiben AI Studio und die Gemini API als Angebot für Entwickler „for professional or business purposes, not for consumer use“.
   - Ältere Fassungen verboten ausdrücklich Dienste, die sich an unter 18-Jährige richten.
   - IB-Schüler sind überwiegend 16–19 Jahre alt **[Annahme]**.

   Für KLAUSURKOMPASS braucht es eine **bezahlte API**. Bei Claude gelten dann die Zusatzregeln für Produkte mit Minderjährigen: KI offenlegen, Schutzmaßnahmen, Monitoring.
4. **Markt:** Es gibt zwei Lager.
   - **Allgemeine KI-Lerntools** (Quizlet, Knowt, StudyFetch, NotebookLM): Material hochladen, daraus lernen.
   - **IB-spezifische Plattformen** (Revision Village, Save My Exams, RevisionDojo): eigene Fragenbanken und Videos, teils mit KI-Tutor.

   **Mögliche Lücke** (Hypothese, in Interviews zu prüfen): ein Werkzeug, das *mit dem eigenen Kursmaterial des Schülers* arbeitet, jede Aussage auf Seite und Zitat belegt, Unbelegtes markiert und daraus einen IB-Prüfungsplan bis zur May/November-Session macht. Es ist günstiger als die IB-Plattformen und nutzt keine geschützten IB-Prüfungen.
5. **Größter Konkurrent ist kostenlos: NotebookLM.**
   - Es antwortet aus eigenen Quellen mit Zitaten.
   - Free: 50 Chat-Anfragen pro Tag laut Google-FAQ.

   Die Differenzierung muss daher über **IB-Prüfungslogik + Planung + Lernschleife** laufen, nicht über „Chat mit PDFs“.
6. **Budget unter 100 €** reicht für Validierung und einen kleinen MVP-Test, wenn die KI-Kosten pro Nutzer gedeckelt sind. Kein Apple-Developer-Konto in dieser Phase (99 $ pro Jahr).
7. **Empfehlung:**
   - 14 Tage: Validierung (Landingpage, Warteliste, Interviews) **parallel** zum Umbau auf Mehrbenutzer und Englisch.
   - Den Study Planner bauen wir erst, wenn die Interviews den Bedarf bestätigen.

---

## 1. Technischer Projektbericht (Bestandsaufnahme MY BRAIN)

### 1.1 Überblick
| Bereich | Ist-Zustand |
|---|---|
| Umfang | ca. 7.800 Zeilen TypeScript/TSX in `src/` und `tests/`, 24 UI-Komponenten, 15 Seiten, 6 API-Routen |
| Stack | Next.js 16.5 (App Router, Server Components, Server Actions), React 19, TypeScript 5.9, zod 4 |
| Hosting | Vercel (Hobby), Projekt `history-channel-my-brain`, Auto-Deploy bei Push |
| Datenbank | libSQL/Turso (lokal SQLite-Datei), 13 Tabellen + FTS5-Volltextindex, eigene Migrationen |
| Dateien | Speicher-Abstraktion mit 3 Treibern: lokal, Cloudflare R2, Vercel Blob (privat, OIDC) |
| KI | Anthropic Claude (Haiku/Sonnet/Opus, Router, Citations, Budget) **oder** Google Gemini (Gratis-Kontingent) |
| Auth | **Ein** Passwort (`APP_PASSWORD`) + HMAC-signiertes Session-Cookie |
| Sprache | Deutsch, fest im Code |
| Tests | Vitest 80/80, eigener Playwright-E2E-Lauf 52/52 (gegen Mock-APIs, keine echten Schlüssel) |

### 1.2 Vorhandene Funktionen
| Funktion | Status | Wo im Code |
|---|---|---|
| Fächer anlegen, bearbeiten, sortieren, archivieren | ✅ | `lib/repositories/subjects.ts`, `components/SubjectForm.tsx` |
| Themen je Fach mit Halbjahr und Lernstatus | ✅ (Abitur-Logik) | `topics.ts`, `TopicItem.tsx` |
| Dashboard mit Abitur-Countdown | ✅ | `app/(app)/page.tsx` |
| Upload: PDF, PPTX, DOCX, TXT/MD mit Texterkennung pro Seite/Folie; Bilder nur gespeichert | ✅ | `lib/extract/index.ts` (unpdf, mammoth, fflate), `UploadPanel.tsx` |
| Direkt-Upload vom Browser in den Speicher (signierte URLs) | ✅ | `lib/storage/*`, `api/dokumente/[id]/*` |
| Volltextsuche über alle Unterlagen (FTS5/BM25) | ✅ | `lib/ai/retrieval.ts`, `/unterlagen` |
| Fragen mit Quellen: Antwort streamt, Belege mit Dokument, Seite und wörtlichem Zitat (Claude Citations), „[Allgemeinwissen]“ gelb markiert | ✅ | `lib/ai/answer.ts`, `format.ts`, `AnswerView.tsx` |
| Automatische Modellwahl (Haiku → Sonnet → Opus) mit manuellem Übersteuern | ✅ | `lib/ai/router.ts`, `models.ts` |
| Kostenzählung pro Anfrage + Monatslimit, Sperre vor Überschreitung | ✅ | `lib/ai/budget.ts`, Tabelle `api_usage` |
| Gemini als alternativer Anbieter (Belege nur Dokument + Seite, ohne Zitat) | ✅ | `lib/ai/gemini.ts`, `provider.ts` |
| Lernzettel aus Thema oder Dokument, mit Quellen | ✅ | `lib/learn/generate.ts`, `material.ts` |
| Karteikarten (KI + eigene), Lernkartei nach Leitner (5 Fächer), Quellen mit Zitat-Prüfung | ✅ | `leitner.ts`, `FlashcardReview.tsx`, `CardSourceLine.tsx` |
| Multiple-Choice-Abfragen mit Erklärung und Auswertung | ✅ | `QuizRunner.tsx`, Tabellen `quizzes`, `quiz_attempts` |
| OCR für Scans/Fotos | ❌ geplant („später“), ehrlich als nicht verfügbar gekennzeichnet | `lib/features.ts` |
| Study Planner / Lernplan | ❌ fehlt | – |
| Prüfungstraining mit offenen Fragen und Bewertung | ❌ fehlt (nur Multiple Choice) | – |
| Mehrere Nutzer, Registrierung, Bezahlung | ❌ fehlt | – |
| Englische Oberfläche / i18n | ❌ fehlt | – |

### 1.3 Frontend
- Server Components plus wenige Client-Komponenten: Upload, Chat, Generator, Lernkartei, Quiz.
- Eigenes CSS-System (`globals.css`) ohne UI-Bibliothek. Responsive geprüft für Desktop, iPad quer/hoch und iPhone; Dunkelmodus; Touch-Ziele ≥ 44 px.
- Streaming-Antworten per NDJSON (`meta/text/cite/reset/done/error`). Das Protokoll ist sauber und funktioniert auch für eine spätere native App.
- **Schwächen für das Produkt:**
  - Alle Texte stehen direkt im JSX (deutsch). Es gibt keine i18n-Schicht.
  - Begriffe sind Abitur-spezifisch (Leistungskurs, 2. Prüfungsfach, Halbjahr).

### 1.4 Backend
- Next.js Route Handlers für alles mit Streaming oder Upload: `/api/fragen`, `/api/lernen`, `/api/dokumente/...`, `/api/health`.
- Der Rest läuft über **Server Actions** (`lib/actions/*`).
- **Wichtig für iOS/Android später:** Server Actions kann eine native App nicht sinnvoll aufrufen. Für eine App braucht es eine REST-Schicht (z. B. `/api/v1/...`). Die Repository-Schicht (`lib/repositories/*`) lässt sich dafür direkt wiederverwenden.
- Validierung durchgehend mit zod; Fehlermeldungen auf Deutsch.

### 1.5 Datenbank
- 13 Tabellen:
  - Fächer, Themen und Dokumente: `subjects`, `topics`, `documents`, `document_pages`.
  - Chat und Kosten: `conversations`, `messages`, `api_usage`.
  - Lernen: `summaries`, `flashcards`, `quizzes`, `quiz_attempts`.
  - Sonstiges: `settings`, `schema_migrations`.
- Dazu `page_index` (FTS5, `unicode61 remove_diacritics 2`, sprachneutral, funktioniert auch für Englisch).
- **Kein Mandantenkonzept:** Keine Tabelle hat `user_id`. Für B2C muss jede Tabelle und jede Abfrage nach Nutzer gefiltert werden. Das ist der wichtigste und risikoreichste Umbau, weil ein Fehler fremde Unterlagen zeigen könnte.
- Turso/libSQL ist für den Start ausreichend. Für viele Nutzer ist das Modell „eine DB, `user_id` überall“ einfacher als „eine DB pro Nutzer“ **[Annahme, vor Umbau entscheiden]**.

### 1.6 KI-Integration
- **Stärke:**
  - Echte Quellenbelege über die Citations-Funktion der Claude-API: Dokument, Seite und wörtliches Zitat kommen von der API, nicht aus dem Fließtext.
  - Allgemeinwissen ist sichtbar markiert.
  - Genau das fordert die Produktdefinition („Quellenbezüge anzeigen, Unbelegtes kennzeichnen“). Das ist **das wertvollste wiederverwendbare Stück**.
- **Kostenkontrolle:**
  - Jede Anfrage wird mit Token-Preisen verbucht.
  - Vor der Anfrage wird der Worst Case gegen das Monatslimit geprüft.
  - Für B2C muss das pro Nutzer laufen (Kontingente pro Plan).
- **Gemini-Pfad:** Er funktioniert technisch. Das Gratis-Kontingent ist aber für ein kommerzielles Produkt mit Minderjährigen ungeeignet, siehe 0.3 und 5.4.
- **Retrieval:**
  - Bis zu 8 Seiten, max. 60.000 Zeichen, per Volltextsuche.
  - Ohne Vektorsuche. Für Fragen mit anderen Wörtern als im Material kann das Treffer verpassen.
  - Erst ergänzen, wenn Tests das zeigen.

### 1.7 Authentifizierung
- Ein gemeinsames Passwort aus der Umgebung, ein signiertes Cookie, Login-Schutz auf allen Seiten und APIs (in E2E getestet).
- **Für B2C nicht wiederverwendbar.** Es braucht:
  - Konten (E-Mail-Login),
  - Passwort-Reset bzw. Magic Link,
  - Löschung des Kontos mit allen Daten (DSGVO),
  - später „Sign in with Apple“ (Pflicht im App Store, wenn andere Social Logins angeboten werden **[Annahme, vor iOS prüfen]**).

### 1.8 Dateiupload
- Gut gebaut:
  - Datei geht direkt vom Browser in den privaten Speicher; der Server prüft Typ, Größe, Pfad und Status.
  - Gefälschte Dateien (umbenannte Endung) werden abgelehnt.
  - Keynote mit Export-Hinweis.
- Fehlt: OCR für handschriftliche Notizen und Scans. Für IB-Schüler wahrscheinlich relevant **[Annahme, in Interviews prüfen]**.
- Kosten: Speicher ist pro Nutzer zu begrenzen (Kontingent).

### 1.9 Technische Qualität
| Kriterium | Bewertung |
|---|---|
| Typsicherheit | ✅ strikt, `tsc` sauber |
| Tests | ✅ Unit + E2E inkl. Sicherheit (Login-Schutz, keine Geheimnisse im Frontend-Bundle) |
| Sicherheit | ✅ keine Schlüssel im Frontend, private Dateien, signierte URLs, Fehlertexte ohne Geheimnisse |
| Ehrlichkeit | ✅ nicht fertige Funktionen sind sichtbar als „geplant“ markiert |
| Skalierung | ⚠️ ein Nutzer, keine Rate-Limits pro Nutzer, keine Hintergrund-Jobs (große Uploads laufen in der Anfrage) |
| Wartbarkeit | ✅ klare Schichten: `repositories` / `actions` / `ai` / `learn` / `storage` |
| Lokalisierung | ❌ keine |
| Struktur | ⚠️ liegt im YouTube-Repo `History-Channel`; für ein Produkt besser ein eigenes Repository |

---

## 2. Marktvergleich

Alle Zahlen stammen aus Sekundärquellen (Testberichte, Vergleichsseiten). Mehrere davon sind selbst Wettbewerber und damit parteiisch. Die Preise schwanken je nach Quelle, Land und App-Store.

| | Quizlet | Knowt | StudyFetch | NotebookLM (Google) | Revision Village | Save My Exams | RevisionDojo |
|---|---|---|---|---|---|---|---|
| Typ | Karteikarten + KI | Karteikarten + KI, Quizlet-Alternative | KI-Tutor auf eigenem Material | Recherche/Notizbuch auf eigenen Quellen | IB-Plattform (Fragenbank, Videos) | Revision Notes, Fragen, für viele Systeme | IB-Plattform mit KI-Tutor |
| Eigenes Material hochladen | Magic Notes (Plus) | ja (KI-Generierung, im Free gedeckelt) | ja (Kern) | ja (Kern) | nein (eigene Inhalte) | nein (eigene Inhalte) | teils (Coursework-Bewertung in Pro) |
| KI-Chat mit Quellen | Q-Chat laut neueren Quellen **eingestellt** (seit Juni 2025) | KI-Erklärungen (Paid) | Spark.E, antwortet aus Folien/Texten | **ja, Inline-Zitate auf die Stelle im Dokument** | Newton AI (laut Vergleichsseite) | Smart Mark (KI-Bewertung) | Jojo AI |
| IB-Bezug | nein | nein | nein | nein | **ja** (stark in Mathe) | ja (u. a. IB) | **ja** (alle IB-Fächer) |
| Lernplan | nicht gefunden | nicht gefunden | nicht gefunden | nein | nicht geprüft | nicht geprüft | Workload-Tools in Pro |
| Preis (Spannen laut Quellen) | Plus 7,99 $/Monat oder 35,99 $/Jahr; Plus Unlimited 9,99 $/Monat oder 44,99 $/Jahr (USA) | Free großzügig; bezahlt ca. 5–25 $/Monat, Tarifnamen widersprüchlich | Free: 10 Chats, 2 Uploads; Base ~7,99 $/Monat; Premium ~11,99 $/Monat | **kostenlos**: 100 Notebooks, 50 Quellen je Notebook, 50 Chats/Tag | 249 $ pro Kurs bzw. 499 $ Komplettpaket (einmalig bis Prüfung), oder ~70 $/Monat | Essential ~40 $/Monat oder ~96 $/Jahr | Plus ~17 $/Monat (Herstellerangabe); Pro im 24-Monats-Angebot ~19 $/Monat |
| Gemeldete Schwächen | Monatsgrenzen in Plus (Learn-Runden, Tests) | – | Antworten in technischen Fächern nicht immer zuverlässig; Probleme mit Diagrammen | nicht prüfungsorientiert, kein Lernplan, keine Karteikarten-Wiederholung | teuer, Schwerpunkt Mathe | Fokus auf fertige Inhalte statt eigenem Unterricht | gemischte Trustpilot-Bewertungen (z. B. Sperre von Funktionen in der Prüfungszeit) |

### 2.1 Mögliche Marktlücken (Hypothesen, nicht belegt)
1. **„Mein Unterricht statt generischer Inhalte“:**
   - IB-Plattformen liefern eigene Fragenbanken.
   - Allgemeine KI-Tools kennen das IB-Bewertungssystem nicht.
   - Niemand in dieser Liste verbindet *eigenes Kursmaterial* mit *IB-Prüfungslogik* (Paper-Struktur, 1–7-Skala, Session-Termin). Ob Schüler das wollen, ist offen.
2. **Vertrauen durch überprüfbare Belege:**
   - NotebookLM zeigt Zitate, ist aber nicht prüfungsorientiert.
   - Für Lernende, die Halluzinationen fürchten, könnte „jede Aussage → Seite + Zitat, Unbelegtes markiert“ ein Grund zum Wechseln sein.
3. **Preis:** Zwischen den allgemeinen Tools (ca. 3–12 $/Monat) und den IB-Plattformen (ca. 96–499 $) liegt eine Preislücke. Ob dort Zahlungsbereitschaft besteht, ist unbekannt.
4. **Planung bis zur Prüfung:** Ein Plan, der aus Prüfungsdatum, Fächern (HL/SL) und dem Lernstand der Karteikarten automatisch die nächsten Lerneinheiten ableitet. In den geprüften Quellen habe ich das bei keinem Anbieter gefunden. Das heißt nicht, dass es das nicht gibt.

### 2.2 Differenzierung (Vorschlag)
> **KLAUSURKOMPASS turns *your own* IB class materials into a source-checked study plan – every answer cites the page it came from, and anything that doesn't is flagged.**

- **Gegen NotebookLM:** prüfungsorientiert (IB-Fächer, HL/SL, Paper-Formate, Session-Countdown), mit Lernschleife (Karten → Training → Plan).
- **Gegen Quizlet/Knowt/StudyFetch:** IB-Fokus und strenge Belegpflicht statt allgemeiner KI.
- **Gegen Revision Village/Save My Exams/RevisionDojo:**
  - arbeitet mit dem Material *deiner* Lehrkraft, also passend zum eigenen Unterricht;
  - günstiger;
  - keine fremden Prüfungsaufgaben.
- **Ehrliche Schwäche:** Ohne eigene Fragenbank wirkt das Produkt anfangs „leerer“ als IB-Plattformen. Es lebt davon, dass Schüler Material hochladen.

### 2.3 Hinweis zum Produktnamen
„Klausur“ ist ein deutsches Wort. Für englischsprachige IB-Schüler ist der Name vermutlich weder verständlich noch leicht zu buchstabieren **[Annahme]**. Vorschlag:
- In der Landingpage-Phase zwei Varianten testen: KLAUSURKOMPASS vs. einen englischen Arbeitstitel.
- Vor jeder Ausgabe für Branding eine Markenrecherche machen (EUIPO/USPTO).

---

## 3. Produktkonzept

### 3.1 Positionierung
**Your Personal AI Study Coach – for IB Diploma students, built on your own class materials.**

### 3.2 Die fünf Kernfunktionen und wie sie zusammenhängen
```
             ┌──────────────────── Study Planner ◄──────────────────┐
             │  (Prüfungsdaten, HL/SL, Themen, Zeit pro Woche)       │
             ▼                                                       │
Smart Upload ──► Material-Bibliothek (Fach → Thema → Seiten) ───────┤
             │                                                       │
             ├──► AI Study Assistant (Chat mit Belegen, „Unbelegt“)  │
             │         │ „Mach daraus Karten“ / „Prüf mich“          │
             ├──► Smart Flashcards (Wiederholung, Quelle je Karte) ──┤ Lernstand
             └──► Exam Trainer (Fragen im IB-Stil aus eigenem      ──┘ (Schwächen je Thema)
                   Material, Bewertung mit Begründung + Quelle)
```

| # | Funktion | Kern | Basis im Bestand | Neu nötig |
|---|---|---|---|---|
| 1 | **Smart Upload** | PDF/PPTX/DOCX/Notizen hochladen, automatisch Fach und Thema zuordnen | Upload, Extraktion, Speicher | KI-Vorschlag für Fach/Thema; OCR (später) |
| 2 | **AI Study Assistant** | Antworten primär aus Material, jede Aussage mit Seite und Zitat, Unbelegtes als „Not from your materials“ markiert | Fragen-Route, Citations, `AnswerView` | Englische Prompts; pro Nutzer gefilterte Suche; Kontingente |
| 3 | **Smart Flashcards** | Karten aus Material oder Chat, Wiederholung nach Leitner/Spaced Repetition, Quelle je Karte | Karten, Leitner, Zitat-Prüfung | Aus Chat-Antwort Karten erstellen; Lernstand an Planner melden |
| 4 | **Exam Trainer** | Fragen im IB-Stil (Kurzantwort, strukturierte Frage, Essay-Gliederung) **aus eigenem Material**; KI-Feedback mit Begründung und Quelle; Lernstand je Thema | Multiple-Choice-Abfragen | Offene Fragen + Bewertung; Fach-Vorlagen (Paper-Typen) ohne IB-Originaltexte |
| 5 | **Study Planner** | Aus Session-Termin, Fächern, Themen und Wochenzeit einen Plan erzeugen; schwache Themen priorisieren; fällige Karten einplanen | Fächer/Themen-Modell, Abitur-Countdown | Komplett neu (ohne KI machbar, regelbasiert) |

**Grundregeln (aus deinen Vorgaben):**
- Material des Nutzers hat Vorrang.
- Allgemeinwissen ist erlaubt, aber sichtbar markiert.
- Nicht fertige Funktionen werden nicht vorgetäuscht, sondern als „Coming soon“ gekennzeichnet.

### 3.3 Monetarisierung (Vorschlag, in der Validierung zu testen)
- **Free:**
  - wenige Uploads,
  - begrenzte KI-Anfragen pro Tag mit dem günstigsten Modell,
  - Karten und Planner unbegrenzt (kosten kaum KI).
- **Pro:** Preis in der Validierung testen, z. B. 5 / 8 / 12 € pro Monat als Preisanker **[Annahme, keine Marktzahl]**. Mehr Uploads, mehr KI, Exam Trainer mit Bewertung.
- Später eventuell ein Session-Pass (bis zur Prüfung), wie es IB-Plattformen anbieten.

---

## 4. Internationalisierung

### 4.1 Erster Markt: IB Diploma Programme (englischsprachig)
| Aspekt | Planung |
|---|---|
| Struktur | 6 Fächer, je Note 1–7, plus bis zu 3 Punkte aus TOK und Extended Essay; Maximum 45; Bestehen u. a. ab 24 Punkten (laut IBO-Seite zu Passing Criteria; genaue Regeln dort prüfen) |
| Fächer im Datenmodell | Fach mit `level` = HL/SL (statt LK/GK), Fächergruppe (Groups 1–6) und Core (TOK, EE, CAS) als eigene Kategorie |
| Prüfungsformate | Papers (extern) und Internal Assessment (intern, moderiert); EE und TOK haben eigene Formate. Der Exam Trainer bekommt **eigene, selbst geschriebene** Vorlagen je Format (z. B. „Short-answer“, „Data-based“, „Essay outline“). |
| Prüfungstermine | May- und November-Session. Die konkreten Daten pflegt der Nutzer selbst. Den offiziellen Kalender nicht kopieren, sondern verlinken. |
| Lernmaterialien | Nur das, was der Nutzer selbst hochlädt (Unterrichtsfolien, eigene Notizen). Inhalte bleiben privat und werden nie zwischen Nutzern geteilt. |
| Academic Integrity | IB hat eine Academic-Integrity-Policy. Für IA/EE: **keine Texte für Abgaben schreiben**, sondern Feedback und Struktur geben. Das schützt Nutzer und Produkt. |

### 4.2 Urheberrecht – was wir nicht tun
- Die IBO schreibt: Jede nicht ausdrücklich erlaubte Nutzung von IB-Material ist ohne schriftliche Genehmigung verboten. Dritte brauchen eine Lizenz.
- Für das Produkt folgt daraus:
  - Keine IB-Past-Papers, Markschemes oder Subject Guides ins Produkt übernehmen, weder als Fragenbank noch als KI-Trainingsmaterial.
  - Keine IB-Logos oder Formulierungen wie „official“ oder „IB-approved“.
  - Hinweis auf der Website: „not affiliated with the International Baccalaureate“ (Wortlaut rechtlich prüfen lassen).
  - Wenn ein Nutzer eigene Unterlagen hochlädt, bleibt das seine private Nutzung.
  - Ob das Hochladen gekaufter Past Papers zulässig ist, ist rechtlich nicht geklärt. Im MVP die Nutzungsbedingungen darauf hinweisen lassen und **keine** Funktion „lade Past Papers hoch“ bewerben.

### 4.3 Englische Oberfläche und spätere Mehrsprachigkeit
- i18n-Schicht einführen: alle UI-Texte in `messages/en.json` (später `de.json`), Formatierung von Datum und Zahlen über `Intl`.
- KI-Prompts als eigene Ressourcen je Sprache. Die Antwortsprache folgt der Materialsprache oder der Einstellung.
- Volltextsuche: Der Tokenizer `unicode61` ist sprachneutral. Für Englisch funktioniert er ohne Stemming. Ob das reicht, zeigen die ersten Tests.

### 4.4 Erweiterung auf weitere Schulsysteme
- „Curriculum“ als Konfiguration statt fester Begriffe: Notenskala, Niveaus (HL/SL, LK/GK, AS/A2), Prüfungsformate, Sessions.
- Danach können A-Level, AP oder das deutsche Abitur (der heutige MY-BRAIN-Stand) als weitere Profile laufen, ohne neuen Code pro System.

---

## 5. MVP-Architektur

### 5.1 Ziele
- Auf dem iPad entwickelbar: Claude Code in der Cloud, Vercel-Dashboard im Browser.
- Minimale Kosten.
- Schlüssel nur auf dem Server.
- Später eine native App mit demselben Backend.

### 5.2 Vorschlag
```
Browser / PWA (Next.js, Englisch)          später: iOS/Android-App
        │  HTTPS, Session-Cookie                      │  HTTPS, Bearer-Token
        ▼                                             ▼
Next.js auf Vercel ── Server Actions (Web) ── REST /api/v1/* (für Apps, gleiche Logik)
        │
        ├─ Auth (Konten, E-Mail-Magic-Link)  ← neu
        ├─ Repositories mit user_id-Filter   ← Umbau
        ├─ KI-Schicht (Claude, bezahlte API, Kontingent pro Nutzer) ← vorhanden, erweitern
        ├─ Planner (regelbasiert)            ← neu
        ▼
Turso/libSQL (alle Tabellen + user_id)   Vercel Blob (privat, Pfad pro Nutzer)
```

### 5.3 Was bleibt, was sich ändert
| Baustein | Entscheidung |
|---|---|
| Next.js, React, TypeScript, zod | **behalten** |
| Turso/libSQL + Migrationen + FTS5 | **behalten**, `user_id` in alle Tabellen, Indizes, Tests „Nutzer A sieht nie Daten von B“ |
| Vercel Blob / R2 Speicher-Abstraktion | **behalten**, Pfade `users/<id>/...`, Kontingent pro Nutzer |
| Citations-Antworten, Router, Budget | **behalten**; Budget von „Monat gesamt“ auf „pro Nutzer und Plan“ umbauen |
| Gemini-Gratis-Pfad | **nicht für das Produkt nutzen** (siehe 5.4); Code bleibt für deine private Nutzung |
| Passwort-Login | **ersetzen** durch Konten |
| Server Actions | für Web behalten; für Apps später REST-Endpunkte auf denselben Repositories |
| Deutsch fest im Code | **ersetzen** durch i18n |

### 5.4 KI-Anbieter: Kosten und Regeln
- **Gemini Gratis-Kontingent:** ungeeignet, aus drei Gründen:
  - Google nutzt Eingaben zur Produktverbesserung, menschliche Prüfung ist möglich, und Google rät ausdrücklich, keine personenbezogenen Daten zu senden.
  - Die aktuellen Bedingungen nennen „professional or business purposes, not for consumer use“.
  - Ältere Fassungen verboten Dienste für unter 18-Jährige.
- **Claude (bezahlt):**
  - Die Usage Policy erlaubt Produkte für Minderjährige *mit* Schutzmaßnahmen: KI-Offenlegung, Moderation, Monitoring und Meldewege, Hinweise zur sicheren Nutzung.
  - Anthropic kann das prüfen. Das muss vor dem Start umgesetzt und dokumentiert sein.
- **Kosten pro Anfrage, Schätzung [Annahme]:**
  - Preise aus `models.ts`, Stand Dezember 2026; vor dem Start auf der Anthropic-Preisseite prüfen.
  - Typische Anfrage: ca. 15.000 Eingabe-Tokens (8 Seiten Material) und 800 Ausgabe-Tokens.

| Modell | Preis pro 1 Mio. Tokens (Ein/Aus) | Kosten pro Anfrage (Schätzung) |
|---|---|---|
| Haiku 5.5 | 0,10 $ / 0,50 $ | ca. 0,002 $ |
| Sonnet 5.5 | 2 $ / 10 $ | ca. 0,04 $ |
| Opus 5.5 | 4 $ / 20 $ | ca. 0,08 $ |

- **Folgerung für den MVP:**
  - **Haiku als Standard** für Free und Test.
  - Sonnet/Opus nur für Pro oder für den Exam Trainer (Bewertung).
  - Harte Tages-Kontingente pro Nutzer.
  - Ob Haikus Qualität für IB-Inhalte reicht, ist **ungetestet** und gehört in den Prototyp-Test.

### 5.5 Auth-Optionen (Entscheidung nötig, siehe Abschnitt 9)
| Option | Vorteil | Nachteil |
|---|---|---|
| A) Auth.js/Better Auth + E-Mail-Magic-Link, Daten in Turso | kein neuer Dienst, volle Kontrolle | E-Mail-Versand nötig (z. B. Resend mit Free-Kontingent **[laut Anbieter prüfen]**), mehr eigener Code |
| B) Clerk (gehosteter Login) | sehr schnell, Apple/Google-Login fertig | weiterer Anbieter, Kosten ab bestimmter Nutzerzahl, Daten bei Dritten |
| C) Supabase (Postgres + Auth + Storage) | alles aus einer Hand | großer Umbau von libSQL auf Postgres, doppelte Arbeit |

**Meine Empfehlung: A.**
- Sie baut am meisten auf dem Bestand auf und vermeidet doppelte Arbeit.
- Den Ausschlag geben Mandantenfähigkeit, DSGVO-Löschung und App-Token.

### 5.6 Native App später
- **Weg 1:** PWA (installierbar vom Browser) für den Markttest, 0 € Store-Kosten.
- **Weg 2:** Expo/React Native gegen die REST-API. Echte native App, Code-Teilung nur bei der Logik.
- **Weg 3:** Capacitor-Hülle um die Web-App. Schnell, aber Apple lehnt reine Web-Hüllen manchmal ab **[Annahme, Apple-Richtlinie 4.2 prüfen]**.
- Entscheidung erst, wenn der Markttest positiv ist.

### 5.7 Sicherheit und Recht (Pflicht vor öffentlichem Start)
- Keine Schlüssel im Frontend (heute schon automatisch geprüft); Rate-Limits pro Nutzer und IP.
- DSGVO:
  - Datenschutzerklärung,
  - Auftragsverarbeitung mit Vercel, Turso und Anthropic,
  - Konto-Löschung mit allen Dateien,
  - Altersgrenze für die Einwilligung (je nach EU-Land 13–16 Jahre),
  - Impressum (Deutschland).
- Falls du selbst unter 18 bist: Für ein Gewerbe braucht es in Deutschland die Zustimmung der Eltern und ggf. des Familiengerichts (§ 112 BGB). Vor dem ersten Euro Umsatz klären.
- Vercel Hobby ist laut Vercel für nicht-kommerzielle, persönliche Nutzung gedacht **[vor Bezahlfunktion prüfen]**. Spätestens mit Bezahlung: Vercel Pro (20 $/Monat **[laut Preisseite prüfen]**) oder ein Anbieter, der kommerzielle Nutzung kostenlos erlaubt.

---

## 6. Marktvalidierung

### 6.1 Interviewleitfaden (IB-Schüler, 20–30 Min., Englisch)
**Rekrutierung:**
- Eigenes Umfeld, IB-Schulen in der Nähe, Online-Communities.
- Regeln der jeweiligen Community beachten, keine Spam-DMs.
- Bei unter 18-Jährigen: Einverständnis einholen, keine sensiblen Daten speichern.

**Ablauf:**
1. *Kontext:* „Which IB subjects do you take, HL or SL? When is your exam session?“
2. *Aktuelles Verhalten:* „Walk me through the last time you prepared for a test. What did you use?“ Konkrete Tools, Zeit, Material notieren.
3. *Material:* „Where do your class materials live? Slides, notes, textbooks? How much is handwritten?“
4. *Schmerz:* „What was the most frustrating part of revising last time?“ Nicht vorschlagen, zuhören.
5. *KI-Nutzung:* „Do you use AI tools for studying? Which ones? When did you not trust the answer?“
6. *Planung:* „How do you decide what to study each week before exams?“
7. *Bisherige Ausgaben:* „Have you or your parents paid for any study tool? Which, how much, was it worth it?“ Tatsächliches Verhalten zählt mehr als Absichten.
8. *Konzepttest (erst am Ende):* Landingpage oder Prototyp zeigen. „What would you use first? What's missing? What would make you stop using it?“
9. *Zahlungsbereitschaft:* „If this existed today, what would you expect to pay?“ Danach: „Can I add you to the beta list?“ Das ist ein echtes Signal.

**Auswertung:** Pro Interview eine Zeile in einer Tabelle:
- Fächer,
- genannte Tools,
- Top-Schmerz,
- KI-Vertrauen,
- Zahlungsbereitschaft,
- Beta-Zusage (ja/nein).

Keine Zusammenfassungen ohne Rohnotizen.

### 6.2 Landingpage-Struktur
1. **Hero:** „Your Personal AI Study Coach for the IB Diploma“, Unterzeile zur Belegpflicht, Button „Join the waitlist“.
2. **Problem:** drei Sätze aus Interviews (erst nach den Interviews einsetzen, keine erfundenen Zitate).
3. **So funktioniert's:** Upload → Ask (mit Quellen) → Flashcards → Exam Trainer → Plan. Screenshots aus dem echten Prototyp.
4. **Trust:** „Every answer shows the page it came from. Anything that isn't from your materials is clearly flagged.“
5. **Für wen:** IB DP, HL/SL, May/November-Session.
6. **Preisvorschau:** „Free plan + Pro (price TBD)“, optional als Preis-Test mit zwei Varianten.
7. **FAQ:**
   - Datenschutz,
   - Academic Integrity („we don't write your IA/EE“),
   - „not affiliated with the IB“.
8. **Warteliste:** E-Mail, Fächer, Session (Mai/Nov., Jahr), Alter ab 16 bestätigen **[Altersgrenze rechtlich prüfen]**, Einwilligung.
9. Impressum und Datenschutz.

**Messung:** Datenschutzfreundliche Analytics ohne Cookie-Banner-Pflicht oder Vercel Web Analytics (Hobby-Kontingent prüfen).

### 6.3 Wartelisten-Strategie
- **Double-Opt-in** (DSGVO). Bestätigungs-Mail mit einer Frage („What's your biggest revision struggle?“), damit Antworten qualitative Daten liefern.
- **Kanäle**, alle kostenlos:
  - eigene Kontakte zu IB-Schülern,
  - Reddit/Discord-Communities nur dort, wo Eigenwerbung erlaubt ist,
  - Kurzvideos (dein TikTok/YouTube-Know-how) mit echtem Prototyp.
- Kein bezahltes Marketing in dieser Phase.
- **Ehrlichkeit:** keine erfundenen Nutzerzahlen („join 1,000 students“), keine Fake-Testimonials.
- **Beta-Einladungen in Wellen** (z. B. je 10 Personen), damit Feedback und KI-Kosten beherrschbar bleiben.

### 6.4 Prototyp-Testplan
| Schritt | Inhalt |
|---|---|
| Teilnehmende | 5–8 IB-Schüler aus Interviews/Warteliste **[Annahme: realistische Zahl für 14 Tage]** |
| Setup | Englischer Prototyp, eigenes Konto pro Person, eigenes Material (ein Fach), Haiku als Modell, Tageskontingent |
| Aufgaben | 1) Material hochladen · 2) drei echte Fragen zum Stoff stellen · 3) 10 Karten erstellen und lernen · 4) eine Exam-Trainer-Runde · 5) Plan für die nächsten 2 Wochen ansehen (sobald vorhanden) |
| Beobachtung | Wo hängen sie? Klicken sie auf Belege? Vertrauen sie den Antworten? Finden sie Fehler? |
| Messwerte | Aufgabe erledigt ja/nein, Zeit, Anzahl gemeldeter falscher Antworten, Rückkehr nach 7 Tagen (aus Logs), KI-Kosten pro Person (aus `api_usage`) |
| Qualitätscheck | Je Teilnehmer 10 Antworten stichprobenartig prüfen: Beleg passt? Unbelegtes korrekt markiert? |

### 6.5 Entscheidungskriterien (Go / Pivot / Stop)
Die Schwellen sind **meine Vorschläge**, keine Branchen-Benchmarks. Lege sie vor dem Start fest und ändere sie danach nicht mehr.

| Kriterium | Go | Überdenken | Stop |
|---|---|---|---|
| Interviews (Ziel ≥ 10): Anteil, der ohne Vorschlag einen Schmerz nennt, den das Produkt adressiert | ≥ 60 % | 30–60 % | < 30 % |
| Anteil, der schon für ein Lerntool bezahlt hat oder Eltern zahlen lässt | ≥ 30 % | 10–30 % | < 10 % |
| Wartelisten-Anmeldungen (bestätigt) nach 14 Tagen | ≥ 50 | 20–49 | < 20 |
| Landingpage-Conversion (Besucher → bestätigte Anmeldung) | ≥ 10 % | 5–10 % | < 5 % |
| Prototyp: Teilnehmende, die nach 7 Tagen freiwillig wiederkommen | ≥ 50 % | 25–50 % | < 25 % |
| Antwortqualität: Antworten mit passendem Beleg (Stichprobe) | ≥ 90 % | 75–90 % | < 75 % |
| KI-Kosten pro aktivem Testnutzer und Woche | ≤ 0,50 € | 0,50–2 € | > 2 € |

---

## 7. Entwicklungsplan

### 7.1 MVP-Prioritäten
| Prio | Inhalt | Begründung |
|---|---|---|
| **P0** | Mehrbenutzer (Konten, `user_id` überall, Isolationstests), englische UI (i18n), Curriculum „IB“ (HL/SL, Groups, Sessions), bezahlte KI mit Kontingent pro Nutzer, Datenschutz/Impressum/Löschung | Ohne das kein Test mit echten Fremden möglich |
| **P0** | Landingpage + Warteliste (Double-Opt-in) | Validierung läuft parallel zum Bau |
| **P1** | Exam Trainer v1: offene Fragen aus eigenem Material + KI-Feedback mit Quelle | Hauptdifferenzierung zu Karteikarten-Apps |
| **P1** | Study Planner v1 (regelbasiert, ohne KI-Kosten) | Verbindet alle Funktionen; nur bauen, wenn Interviews Bedarf zeigen |
| **P2** | Karten direkt aus Chat-Antworten, Fach/Thema-Vorschlag beim Upload | Verbindung der Funktionen |
| **P3** | OCR, Vektorsuche, Bezahlung (Stripe), native App, weitere Sprachen und Curricula | Erst nach positivem Go-Entscheid |

### 7.2 14-Tage-Plan
Annahme: ca. 2–3 Stunden pro Tag auf dem iPad mit Claude Code. Jeder Tag endet mit Tests (`tsc`, Unit, E2E) und Push.

| Tag | Produkt / Technik | Validierung |
|---|---|---|
| 1 | Neues eigenes Repository für KLAUSURKOMPASS anlegen (Kopie von `my-brain`, Historie bleibt in MY BRAIN), Projektplan finalisieren | Interviewleitfaden finalisieren, 15 mögliche Interviewpartner auflisten |
| 2 | Landingpage (statisch, Englisch) + Warteliste mit Double-Opt-in | Landingpage live, erste Kontakte anschreiben |
| 3 | DB-Migration: `users`-Tabelle, `user_id` in allen Tabellen | Interview 1–2 |
| 4 | Auth (Magic Link) + Sessions pro Nutzer, Passwort-Login entfernen (nur im neuen Repo; MY BRAIN bleibt unverändert) | Interview 3–4 |
| 5 | Alle Repositories nach `user_id` filtern, Speicherpfade pro Nutzer, **Isolationstests** (Nutzer A ↔ B) | Interview 5 |
| 6 | i18n-Schicht + englische Texte für alle Seiten | Interview 6–7, erste Auswertung |
| 7 | Curriculum „IB“: HL/SL, Groups 1–6, Core, Session-Countdown; KI-Prompts auf Englisch | **Zwischenstand:** Interviewtabelle auswerten, Hypothesen anpassen |
| 8 | Bezahlte KI (Claude Haiku Standard), Kontingent pro Nutzer und Tag, Schutzmaßnahmen für Minderjährige (KI-Hinweis, Moderation, Melde-Button) | Interview 8–9 |
| 9 | Datenschutzerklärung, Impressum, Konto-Löschung, Altersabfrage | Interview 10 |
| 10 | Exam Trainer v1: offene Fragen aus Material, Feedback mit Quelle | Beta-Einladungen Welle 1 (5 Personen) |
| 11 | Study Planner v1 (nur wenn Interviews ihn stützen, sonst: Karten aus Chat + Upload-Zuordnung) | Prototyp-Tests 1–3 (beobachtet, per Videocall) |
| 12 | Fehler aus Tests beheben, Antwortqualität stichprobenartig prüfen | Prototyp-Tests 4–5 |
| 13 | Kosten- und Nutzungsauswertung aus `api_usage`, Logs | Wartelisten- und Landingpage-Zahlen erheben |
| 14 | Bericht: Messwerte gegen Kriterien aus 6.5 | **Go / Pivot / Stop-Entscheidung** |

---

## 8. Kostenübersicht (Budget < 100 €)
Preise laut Anbieterseiten oder Sekundärquellen; vor dem Kauf prüfen. Umrechnung grob 1 $ ≈ 1 € **[Annahme]**.

| Posten | Validierung (14 Tage) | Bemerkung |
|---|---|---|
| Vercel (Hobby) | 0 € | Nicht-kommerziell; vor Bezahlfunktion auf Pro (ca. 20 $/Monat) oder Alternative wechseln |
| Turso (Free) | 0 € | Free-Kontingent laut Anbieter prüfen |
| Vercel Blob | 0 € | im Hobby-Kontingent, Uploads pro Nutzer begrenzen |
| Domain (.com o. ä.) | ca. 10–20 € pro Jahr **[Schätzung]** | erst nach Namensentscheidung kaufen |
| E-Mail-Versand (Magic Link, Warteliste) | 0 € | Free-Kontingent eines Anbieters wie Resend **[prüfen]** |
| KI (Claude, bezahlt) | 10–20 € Prepaid, Auto-Reload aus | Haiku: ca. 0,002 $ pro Anfrage → 10 $ ≈ 5.000 Anfragen **[Schätzung]**; harte Limits im Code |
| Analytics | 0 € | Vercel Web Analytics (Kontingent) |
| Apple Developer Program | **nicht jetzt** (99 $ pro Jahr) | erst nach Go |
| Google Play Developer | **nicht jetzt** (25 $ einmalig) | erst nach Go |
| Rechtstexte | 0 € (Generatoren) | professionelle Prüfung vor Bezahlstart einplanen (nicht im Budget) |
| **Summe Validierung** | **ca. 20–40 €** | Puffer für Mehrverbrauch KI |

**Laufend nach Go (grob, pro Monat) [Schätzung]:**
- Vercel Pro ca. 20 $.
- KI abhängig von Nutzern: bei 100 aktiven Nutzern mit je 50 Haiku-Anfragen ca. 10 $; mit Sonnet ca. 200 $. Darum Haiku als Standard und Kontingente.
- Domain.
- Ab Bezahlfunktion: Zahlungsanbieter-Gebühren pro Transaktion.

---

## 9. Entscheidungen, die ich von dir brauche (bevor ich programmiere)
1. **Eigenes Repository** für KLAUSURKOMPASS (empfohlen), oder weiter im `History-Channel`-Repo?
2. **Auth-Option** A (Magic Link, empfohlen), B (Clerk) oder C (Supabase)?
3. **KI:** Ist ein bezahltes Prepaid-Budget (10–20 €) für den Test ok? Ohne Bezahlung ist ein öffentlicher Test mit Minderjährigen nicht regelkonform möglich (siehe 5.4).
4. **Name:** Testen wir KLAUSURKOMPASS gegen einen englischen Arbeitstitel?
5. **MY BRAIN bleibt unverändert** als deine private App. Einverstanden, dass KLAUSURKOMPASS eine Kopie wird und MY BRAIN nicht umgebaut wird?

---

## 10. Quellen
**Konkurrenz:**
- [Nibble – Quizlet Cost 2026](https://nibble-app.com/blog/quizlet-cost)
- [The Study Mill – Quizlet Plus](https://thestudymill.com/blog/is-quizlet-plus-worth-it)
- [AI Flow Review – Quizlet Plus](https://aiflowreview.com/quizlet-plus-worth/)
- [ExamClutch vs Quizlet](https://examclutch.com/blog/examclutch-vs-quizlet)
- [Wikipedia – Quizlet](https://en.wikipedia.org/wiki/Quizlet)
- [Dupple – StudyFetch Review](https://dupple.com/reviews/study-fetch)
- [Toolchase – StudyFetch](https://toolchase.com/tool/studyfetch/)
- [Agent Finder – StudyFetch](https://agent-finder.co/reviews/studyfetch)
- [Appscribed – StudyFetch](https://appscribed.com/software/study-fetch-ai-learning-review/)
- [CodaOne – Knowt](https://www.codaone.ai/tools/knowt/)
- [Timtis – Knowt Review](https://www.timtis.com/blog/knowt-review-features-pricing-the-free-plan-and-whether-it-is-worth-it-in-2026/)
- [Synt – Knowt vs Quizlet](https://synt.app/blog/en/knowt-vs-quizlet.html)
- [Google – NotebookLM FAQ](https://support.google.com/notebooklm/answer/16269187?hl=en)
- [Google for Education – NotebookLM](https://edu.google.com/intl/ALL_au/ai-notebooklm/)
- [Pastpaperprep – Revision Village vs Save My Exams](https://pastpaperprep.com/articles/revision-village-vs-save-my-exams)
- [Thula – Revision Village Review](https://thethula.com/reviews/revision-village-review) (Wettbewerber)
- [MentorMatch – IB Revision Websites](https://www.mentormatch.com/en-ae/blog-post/best-ib-revision-websites-2027-which-are-worth-it)
- [RevisionDojo – Pricing Blog](https://www.revisiondojo.com/blog/is-revisiondojo-worth-it-pricing-free-plan) (Hersteller)
- [RevisionDojo – Plans explained](https://www.revisiondojo.com/help-center/plans-explained)
- [Trustpilot – RevisionDojo](https://ie.trustpilot.com/review/revisiondojo.com)

**IB und Recht:**
- [IBO – Rules for use of IB Intellectual Property](https://www.ibo.org/en/terms-and-conditions/intellectual-property/)
- [IBO – Licensing policies](https://ibo.org/become-an-ib-school/ib-publishing/licensing/licensing-policies/)
- [IBO – DP passing criteria](https://ibo.org/about-the-ib/what-it-means-to-be-an-ib-student/recognizing-student-achievement/about-assessment/dp-passing-criteria/)
- [IBO – Understanding DP assessment](https://ibo.org/programmes/diploma-programme/assessment-and-exams/understanding-ib-assessment/)
- [IBO – Academic integrity policy](https://ibo.org/globalassets/new-structure/programmes/shared-resources/pdfs/academic-integrity-policy-en.pdf)

**KI-Anbieter:**
- [Gemini API Terms (aktuell)](https://ai.google.dev/terms)
- [Gemini API Terms (Vorschau)](https://ai.google.dev/gemini-api/terms_preview)
- [Gemini API Terms, Archiv 25.09.2025](https://ai.google.dev/gemini-api/terms-archive/terms_09_25_25)
- [Gemini API Terms, Archiv 03.04.2025](https://ai.google.dev/gemini-api/terms-archive/terms_04_03_25)
- [Anthropic – Guidelines for Organizations Serving Minors](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors)
- [Anthropic – Updating our Usage Policy](https://anthropic.com/news/updating-our-usage-policy)
