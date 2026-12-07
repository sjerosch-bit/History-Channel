# Bericht – MY BRAIN, Phase 3: Claude fragen – mit Quellen

**Datum:** 7. Dezember 2026 · **Ergebnis:** „Fragen“ ist eingebaut und getestet – gegen eine nachgebaute Claude-API, weil hier kein API-Schlüssel vorliegt (und keine Kosten entstehen sollten).
**Automatische Tests:** 53/53 Unit-Tests ✅ (15 neu) · 43/43 Browser-Prüfungen ✅ (7 neu, 3 erweitert) · TypeScript ✅ · Build ohne Warnungen ✅

## 1. Deine Entscheidungen
| Frage | Entscheidung → Umsetzung |
|---|---|
| Monatslimit | **10 $** (in den Einstellungen änderbar, 0–500 $) |
| Modellwahl | **Automatisch mit Übersteuern**: Haiku für ganz einfache/alltägliche Fragen, Sonnet nur für wirklich einfache, Opus für alles Schwierige – **im Zweifel Opus**. Im Eingabefeld wählbar: Automatisch / Haiku / Sonnet / Opus |
| Texterkennung (OCR) | **Später** – in der App als „Geplant · später“ markiert |

## 2. Neue Funktionen
| Funktion | Details |
|---|---|
| Seite „Fragen“ | Neuer Menüpunkt. Frage eingeben, Suchbereich wählen (alle Fächer oder ein Fach), Modell wählen. Antwort erscheint live (Streaming). Liste aller Gespräche mit Fach, Fragenzahl und Kosten |
| Gespräche | Rückfragen im selben Gespräch (Claude kennt die letzten Fragen und Antworten). Löschen mit Rückfrage |
| Quellen | Jede Aussage aus deinen Unterlagen trägt eine Nummer. Unter der Antwort: Dokument, Seite/Folie, Fach, Thema und das **wörtliche Zitat**. Ein Klick öffnet das Dokument an genau dieser Seite |
| Allgemeinwissen | Absätze aus Allgemeinwissen sind **gelb** und mit dem Etikett „Allgemeinwissen“ markiert. Oben an jeder Antwort: „Aus deinen Unterlagen (n Quellen)“ / „Enthält Allgemeinwissen“ / „Ohne Beleg aus deinen Unterlagen“ |
| Fachseite | Der Platzhalter ist ersetzt durch „Frage zu diesem Fach stellen“ (Fach ist dann vorausgewählt) |
| Kosten | Jede Antwort zeigt Modell, ob automatisch oder von dir gewählt, und ihre Kosten. Einstellungen: Ausgaben des Monats, Restbudget, Aufschlüsselung nach Modell, Limit |
| Ohne Schlüssel | Ehrlicher Hinweis „Claude ist noch nicht eingerichtet“ mit Anleitung – nichts wird vorgetäuscht |

## 3. So entsteht eine Antwort
1. **Haiku ordnet ein** (ganz einfach / einfach / anspruchsvoll) und liefert Suchbegriffe samt Synonymen. Kosten: etwa 0,03 Cent. Fällt das aus, gilt Opus und es wird mit den Wörtern der Frage gesucht.
2. **Suche in deinen Unterlagen** (Volltextindex, Relevanz-Ranking): bis zu 8 Seiten/Folien, zusammen höchstens 60 000 Zeichen; aus langen Word-/Textdateien nur die passendsten Abschnitte.
3. **Antwort** vom gewählten Modell. Die Unterlagen gehen als Dokumente mit der Belegfunktion der API („Citations“) mit: Die Zitate stammen also aus deinem Text, nicht aus Claudes Gedächtnis. Feste Regeln: Unterlagen zuerst, Allgemeinwissen kennzeichnen, bei Widerspruch den Unterlagen folgen, nie Quellen erfinden.
4. **Ausweichmodell (wichtig zu wissen):** Bei Sonnet und Opus ist das *serverseitige Ausweichen* von Anthropic eingeschaltet. Lehnt das Modell eine Frage ab, antwortet automatisch ein anderes Claude-Modell; in der Antwort steht dann dieses Modell, und sein (ggf. höherer) Preis wird angerechnet.

## 4. Kosten – Schätzung
Preise (Dezember 2026, je 1 Mio. Tokens Eingabe/Ausgabe): Haiku 5.5 0,10/0,50 $ · Sonnet 5.5 2/10 $ · Opus 5.5 4/20 $.

| Frage | geschätzt pro Frage | mit 10 $ etwa |
|---|---|---|
| ganz einfach (Haiku) | ~0,1 Cent | mehrere Tausend |
| einfach (Sonnet) | ~1–3 Cent | 300–1000 |
| anspruchsvoll (Opus, gründlich) | ~4–12 Cent | 80–250 |

Die tatsächlichen Werte hängen von Länge der Unterlagen und Antwort ab; die App zeigt sie dir je Antwort exakt (aus den Token-Zahlen berechnet). Maßgeblich bleibt die Abrechnung in der Anthropic Console.

**Kostenbremse:** Bevor eine Frage gestellt wird, prüft der Server, ob das Restbudget auch den **ungünstigsten Fall** deckt (maximale Antwortlänge, bei Opus ≈ 0,40 $). Gegen Monatsende kann deshalb Opus gesperrt sein, während Haiku/Sonnet noch gehen – die Meldung sagt das. Ist das Limit erreicht, ist das Eingabefeld weg und der Server lehnt ab (402).

## 5. Sicherheit
- Der API-Schlüssel wird nur im Server-Code gelesen (`server-only`); der Browser spricht nur mit `/api/fragen`. Automatisch geprüft: kein Schlüssel im Frontend-Bundle.
- `/api/fragen` nur mit Login (geprüft: 401) und nur als JSON (415 sonst – erschwert Anfragen von fremden Seiten).
- Eingaben werden geprüft (Länge, Modell, Gespräch/Fach existiert).

## 6. Tests
**Browser-Test (echter Server + nachgebaute Claude-API):** Frage über die Fachseite → automatisch Haiku, Beleg aus dem PDF mit Seite und Zitat, Allgemeinwissen markiert, Fettdruck · Rückfrage mit Opus von Hand: Verlauf wird als Klartext mitgeschickt, Ausweichmodell und Beta-Kennung gesetzt · Beleg-Link öffnet die Seite · Kosten werden gezählt, Restbudget sperrt Opus (ohne dass eine Anfrage rausgeht), Limit 0 sperrt alles · 401/415 · Gesprächsliste · Gespräch löschen · nach Neustart ohne Schlüssel: Gespräche bleiben, ehrlicher Hinweis, API antwortet 503 · Seiten „Fragen“ und Gespräch auf Desktop, iPad quer/hoch, iPhone ohne Überlauf, Touch-Ziele ≥ 44 px, Dunkelmodus.
Geprüft wird auch, **was an Claude geschickt würde**: richtiges Modell, Unterlagen als Dokumente mit Belegfunktion und Fach/Thema, keine unzulässigen Parameter.

**Unit-Tests:** Antwortformat und Markierungen, Kostenberechnung, Suche (Präfixe, Umlaute, Fachfilter, Index folgt dem Löschen), Ausschnitte aus langen Texten, Monatslimit und Monatswechsel nach deutscher Zeit, Aufbau der Anfrage, Gesprächsverlauf, Gespräche speichern/löschen.

Screenshots: `docs/screenshots/desktop-antwort-mit-quelle.png`, `ipad-hoch-gespraech.png`, `iphone-fragen.png`, `dark-antwort.png`, `ipad-quer-einstellungen-kosten.png`.

## 7. Grenzen – ehrlich
- **Nicht mit der echten Claude-API getestet** (kein Schlüssel in dieser Umgebung). Die Nachbildung folgt dem dokumentierten Format. Bitte die erste echte Frage kurz prüfen; bei Fehlern zeigt die App eine verständliche Meldung.
- Die Suche ist **wortbasiert**, nicht inhaltlich. Haiku ergänzt Synonyme, aber Fragen mit ganz anderen Worten als in den Unterlagen finden evtl. nichts – dann antwortet Claude mit gekennzeichnetem Allgemeinwissen.
- **Bilder und Scans** ohne erkannten Text kann Claude nicht nutzen (OCR kommt später).
- Opus antwortet gründlich und braucht dafür teils 20–60 Sekunden.
- Schließt du die Seite während einer Antwort, schreibt der Server sie trotzdem zu Ende und speichert sie (die Kosten zählen).
- Die Preise sind im Code hinterlegt (`lib/ai/models.ts`); ändert Anthropic sie, muss die Tabelle angepasst werden.

## 8. Was du tun musst
1. Auf **console.anthropic.com** ein Konto anlegen (unabhängig von Claude Pro), unter *Billing* Guthaben aufladen (z. B. 10 $, Auto-Reload aus).
2. *API Keys → Create Key*, den Schlüssel **selbst** als `ANTHROPIC_API_KEY` eintragen – lokal in `.env.local`, bei Vercel unter *Environment Variables* – und neu starten/deployen. Bitte nicht in den Chat kopieren.
3. Eine Testfrage stellen und unter *Einstellungen* die Kosten ansehen.

## 9. Geänderte/neue Dateien (Auszug)
`src/lib/ai/*` (neu) · `src/app/api/fragen/route.ts` · `src/app/(app)/fragen/**` · `src/components/{AnswerView,ChatComposer,AiParts,BudgetForm}.tsx` · `src/lib/repositories/conversations.ts` · `src/lib/actions/conversations.ts` · Migration 3 (Volltextindex, Gespräche, Kostenprotokoll) · Navigation, Fachseite, Einstellungen, Funktionsregister · `tests/unit/ai.test.ts`, `tests/e2e/run.mjs` (mit nachgebauter API) · README.
Keine bestehende Funktion wurde entfernt; nur der Platzhalter „Claude – noch nicht verfügbar“ wurde durch die echte Funktion ersetzt.
