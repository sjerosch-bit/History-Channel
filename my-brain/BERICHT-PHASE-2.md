# Bericht – MY BRAIN, Phase 2: Unterlagen

**Datum:** 7. Dezember 2026 · **Ergebnis:** Upload, Zuordnung, Textauslese und Suche funktionieren und sind getestet.
**Automatische Tests:** 38/38 Unit-Tests ✅ · 36/36 Browser-Prüfungen ✅ (davon 11 neu für Unterlagen) · TypeScript ✅ · Build ohne Warnungen ✅

## 1. Deine Entscheidungen
| Frage | Entscheidung |
|---|---|
| Dateispeicher in der Cloud | **Cloudflare R2** (10 GB gratis) – lokal ein Ordner `data/uploads`, gleicher Code |
| Texterkennung für Scans/Fotos | **Vorerst nicht** – nur Dateien mit echtem Text werden ausgelesen. Kostenschätzung unten (Abschnitt 5) |

## 2. Neue Funktionen
| Funktion | Details |
|---|---|
| Upload | Mehrere Dateien gleichzeitig, Auswahl oder Drag & Drop, Fortschrittsbalken je Datei, max. 50 MB je Datei. Auf dem iPad öffnet sich die normale Dateiauswahl (Dateien, Fotos, Kamera) |
| Dateitypen | PDF, PowerPoint (.pptx), Word (.docx), .txt/.md, Bilder (JPG, PNG, HEIC, WebP, GIF) |
| Hinweise statt Fehler | Keynote/Pages/Numbers → „als PDF exportieren“; alte .doc/.ppt → „als .docx/.pptx speichern“ |
| Zuordnung | Jedes Dokument gehört zu einem Fach, optional zu einem Thema; Titel, Fach und Thema nachträglich änderbar |
| Textauslese | PDF **je Seite**, PowerPoint **je Folie inkl. Sprechernotizen**, Word und Textdateien; ältere Windows-Textdateien (Umlaute) werden korrekt gelesen |
| Ehrliche Status | „Text erkannt“ · „Kein Text“ (z. B. Scan, mit Hinweis) · „Bild · ohne OCR“ |
| Dokumentseite | Vorschau (PDF, Bild), Öffnen, Herunterladen, erkannter Text mit Seitenangaben, Löschen mit Rückfrage |
| Unterlagen-Seite | Alle Dokumente, Volltextsuche in Titeln und Texten, Treffer mit Seitenzahl und Textausschnitt, Filter nach Fach |
| Fachseite | Upload-Bereich, Filter nach Thema, Anzahl Unterlagen direkt am Thema |
| Dashboard / Einstellungen | Anzahl Unterlagen, „Neue Unterlagen“; Speicherstatus und belegter Platz |

## 3. Sicherheit & Datenschutz
- Datei-Abruf und Upload nur mit Login (geprüft: ohne Login → 401).
- **R2-Bucket bleibt privat.** Uploads gehen über 15 Minuten gültige, signierte Adressen. Größe **und Dateityp** sind mitsigniert, R2 nimmt also nichts anderes an. Downloads laufen über 5 Minuten gültige Links.
- Nach dem Upload prüft der Server die tatsächliche Größe und die **Dateisignatur**: Eine in `.pdf` umbenannte Textdatei wird abgelehnt und vollständig entfernt.
- Speicherpfade werden serverseitig erzeugt; Pfad-Tricks im Dateinamen (`../`) sind wirkungslos (Unit-Test).
- Beim Löschen eines Dokuments oder Fachs werden auch die Dateien entfernt (geprüft im Browser-Test). Abgebrochene Uploads werden nach 24 h automatisch aufgeräumt.
- Kein R2-Schlüssel im Frontend-Bundle (automatisch geprüft).

## 4. Tests
**Neu im Browser-Test (lokaler Speicher, echter Server, Chromium):** PDF-Upload mit Thema · Mehrfach-Upload von PPTX, DOCX, MD, Foto und Scan mit korrekten Status · Ablehnung von Keynote-Datei und Fälschung, ohne dass Reste bleiben · Text je Seite und Download-Datei bytegleich mit dem Original · Folienreihenfolge und Notizen · Umbenennen und Thema wechseln, Themenfilter · Suche mit Seitenangabe · 401 ohne Login · Löschen von Dokument und Fach entfernt Dateien · Dashboard-Zahlen · Datei nach Server-Neustart abrufbar · alle neuen Seiten auf Desktop, iPad (quer/hoch) und iPhone ohne Überlauf, Touch-Ziele ≥ 44 px.

**Neu in den Unit-Tests:** Dateiprüfung, Signaturprüfung, Extraktion aller Typen (inkl. Scan → „kein Text“), Dokument-Lebenszyklus, Suche (inkl. Sonderzeichen), Lösch-Kaskaden, signierte R2-URLs.

### Während der Tests gefunden und behoben
- **R2 hätte jeden Dateityp angenommen:** `Content-Type` wurde nicht mitsigniert. Behoben, ein Test sichert das ab.
- **Deployment-Größe:** Ein Pfad im Speicher-Code hätte das ganze Projekt in die Server-Funktion gepackt. Behoben.
- Kleinere Darstellungsfehler (Großschreibung in Überschriften-Zeile).

### ⚠️ Nicht getestet – bitte beachten
- **Echter Upload zu Cloudflare R2:** Die signierten Adressen sind offline geprüft (Bucket, Pfad, Ablaufzeit, signierte Header). Einen echten Durchlauf gegen R2 oder einen R2-Emulator konnte ich hier nicht ausführen. Das Installieren und Starten des Emulators (moto) wurde in dieser Umgebung blockiert. Sobald dein R2-Bucket steht, teste bitte einmal Upload, Ansehen und Löschen. Alternativ erlaubst du mir den Emulator, dann teste ich es automatisiert.
- **PDF-Vorschau auf dem iPad:** Safari zeigt eingebettete PDFs teils nur mit der ersten Seite. In der App steht ein Hinweis, „Öffnen“ zeigt das ganze Dokument.
- **Sehr große PDFs** (> 600 Seiten) werden nur bis Seite 600 ausgelesen (mit Hinweis). Auf Vercel kann die Auslese sehr großer Dateien an Zeitlimits stoßen; getestet wurden kleine Dateien.

## 5. Was würde Texterkennung (OCR) für Scans und Fotos kosten?
Claude kann Text aus Bildern und gescannten PDF-Seiten lesen. Abgerechnet wird pro Token (Listenpreise, Stand Dezember 2026, US-Dollar). Eine Seite kostet grob **ca. 1.600–2.000 Eingabe-Tokens** (Bild + Anweisung) und **ca. 600–800 Ausgabe-Tokens** (der erkannte Text).

| Modell | Preis Eingabe / Ausgabe je 1 Mio. Tokens | ≈ Kosten pro Seite | ≈ 300 Seiten (ein Halbjahr Arbeitsblätter) |
|---|---|---|---|
| Claude Opus 5.5 (stärkstes Standardmodell) | $4 / $20 | ca. 2 Cent | ca. 7 $ |
| Claude Sonnet 5.5 | $2 / $10 | ca. 1 Cent | ca. 3,50 $ |
| Claude Haiku 5.5 (günstigstes) | $0,10 / $0,50 | ca. 0,06 Cent | ca. 0,20 $ |

Wichtig:
- Die Kosten entstehen **einmal pro hochgeladener Seite**, nicht bei jeder späteren Frage.
- Für Handschrift und schlechte Fotos sind die größeren Modelle zuverlässiger. Bei sauberen Scans genügt erfahrungsgemäß meist auch das günstigste. Das würde ich an echten Unterlagen von dir vergleichen, bevor du dich festlegst.
- Ich würde OCR nur **auf Knopfdruck pro Dokument** einbauen (nicht automatisch), mit Kostenanzeige vorab und einer Monatsgrenze.
- Für die Claude-API brauchst du ein eigenes Konto mit Guthaben in der Anthropic Console. Das ist unabhängig von einem Claude-Abo.

Die Schätzung ist eine grobe Rechnung, keine Messung. Die tatsächlichen Werte hängen von Bildgröße und Textmenge ab.

## 6. Nächste Schritte (Phase 3 – Claude fragen, mit Quellen)
Vor dem Start brauche ich deine Entscheidung:
1. **Welches Modell für Antworten?** Standard wäre Claude Opus 5.5. Eine Frage mit ca. 10 Seiten Unterlagen als Kontext kostet grob 2–5 Cent.
2. **Monatliches Kostenlimit** in der App (z. B. 5 $), danach werden Fragen gesperrt?
3. **OCR** in Phase 3 mit aufnehmen (auf Knopfdruck), oder weiterhin nur echte Texte?

## Screenshots
`docs/screenshots/`: Dokumentseite (iPad hoch), Unterlagen-Suche (iPhone), Fachseite mit Unterlagen (Desktop).
