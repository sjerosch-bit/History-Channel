# Bericht – MY BRAIN, Phase 1

**Datum:** 7. Dezember 2026 · **Ergebnis:** alle Phase-1-Funktionen umgesetzt und getestet.
**Automatische Tests:** 21/21 Unit-Tests ✅ · 25/25 Browser-Prüfungen (End-to-End) ✅ · TypeScript ✅ · Produktions-Build ✅

## 1. Getroffene Entscheidungen (mit dir abgestimmt)

| Thema | Entscheidung |
|---|---|
| Ort | Eigener Unterordner `my-brain/` im bestehenden Repo – die Video-Pipeline bleibt unberührt |
| Stack | Next.js 16 (App Router, TypeScript) – Frontend und Backend in einem Projekt |
| Datenbank | SQLite über **libSQL**: lokal eine Datei, in der Cloud Turso (gleicher Code). Nötig, weil Cloud-Hosting keine dauerhafte lokale Datei erlaubt |
| Hosting | Cloud-fähig (Vercel + Turso, beide mit Gratis-Stufe); lokal sofort nutzbar |
| Zugang | Ein Passwort, signiertes httpOnly-Sitzungscookie (30 Tage) |

## 2. Umgesetzte Funktionen

| Bereich | Funktion | Status |
|---|---|---|
| Grundlage | Projektstruktur, versionierte DB-Migrationen, Repository-Schicht, Zod-Validierung, Health-Check | ✅ |
| Login | Passwortschutz für alle Seiten **und** alle Server Actions, Abmelden, Hinweis bei fehlender Konfiguration | ✅ |
| Dashboard | Begrüßung, Abitur-Countdown, Kennzahlen, Fachkarten mit Fortschritt, „Zuletzt bearbeitet“, Liste geplanter Funktionen | ✅ |
| Fächerverwaltung | Anlegen (Name, Kürzel, Kursart LK/GK, Prüfungsfach 1–5, Lehrkraft, Farbe, Symbol, Notiz), Bearbeiten, Sortieren, Archivieren/Wiederherstellen, endgültig Löschen mit Rückfrage, Schnellstart mit 19 Standardfächern, Schutz vor doppelten Namen | ✅ |
| Fachseite | Kopfbereich, Lernstand, Themen nach Halbjahr (EF, Q1–Q4) gruppiert, Themen anlegen/bearbeiten/löschen, Status per Tipp (Offen → In Arbeit → Gelernt) | ✅ |
| Einstellungen | Vorname, Abiturdatum, Systemstatus (Datenbank, Claude-Schlüssel ja/nein – **ohne API-Aufruf**), Funktionsübersicht | ✅ |
| Navigation & Design | Seitenleiste (Desktop, iPad quer), Tab-Leiste unten (iPad hoch, Smartphone), Safe-Area für iPad/iPhone, Dunkelmodus, Touch-Ziele ≥ 44 px, „Zum Home-Bildschirm“ (Web-Manifest) | ✅ |

### Deutlich gekennzeichnet als „noch nicht verfügbar“
- **Dokumente hochladen** (Phase 2) – Platzhalter auf jeder Fachseite, Button deaktiviert
- **Claude fragen – mit Quellen** (Phase 3)
- **Lernwerkzeuge** (Phase 4)

Es werden **keine** Funktionen vorgetäuscht. Es entstehen **keine Kosten**: Die Claude-API wird in Phase 1 nicht aufgerufen.

## 3. Testergebnisse

### Unit-Tests (`npm test`) – 21/21 ✅
Migrationen (idempotent) · Fächer: Anlegen, Kürzel-Ableitung, doppelte Namen, Bearbeiten, Sortieren, Archivieren, Löschen inkl. Themen, Mehrfach-Anlage · Themen: CRUD, Status, Statistik, unbekanntes Fach, „Zuletzt bearbeitet“ ohne Archiv · Einstellungen · Sitzungstoken (gültig, manipuliert, falsches Secret, Ablauf nach 30 Tagen) · Passwortvergleich · Validierung · Datumsrechnung in deutscher Zeitzone.

### Browser-Test (`npm run test:e2e`) – 25/25 ✅
Echter Produktions-Server + Chromium, frische Datenbank:

1. Health-Check der Datenbank
2. Ohne Login → Umleitung auf /login (4 Seiten)
3. Falsches Passwort wird abgelehnt
4. Login → leeres Dashboard; Cookie ist httpOnly
5. Schnellstart legt 4 Fächer an
6. Neues Fach: Pflichtfeld, doppelter Name, erfolgreiche Anlage mit allen Feldern
7. Fachseite kennzeichnet nicht integrierte Funktionen; Upload-Button deaktiviert
8. Themen: Validierung, Anlage, Gruppierung nach Halbjahr
9. Status weiterschalten, Fortschritt aktualisiert sich
10. Thema bearbeiten und löschen (mit Rückfrage)
11. **Sicherheit:** Eine mitgeschnittene Server-Action-Anfrage bleibt ohne Login wirkungslos. Gegenprobe: Mit Login wirkt sie.
12. Fach umbenennen → Navigation aktualisiert
13. Sortieren
14. Archivieren (verschwindet aus Dashboard), Wiederherstellen, endgültig Löschen
15. Einstellungen → Begrüßung und Countdown im Dashboard
16. Unbekanntes Fach → Seite „Nicht gefunden“
17.–20. Responsive auf **Desktop 1440×900, iPad quer 1180×820, iPad hoch 820×1180, iPhone 390×844**: richtige Navigation, kein horizontales Scrollen, alle Touch-Ziele ≥ 44 px (je 5 Seiten)
21. Dunkelmodus
22. Abmelden beendet die Sitzung
23. **Daten bleiben nach Server-Neustart erhalten**
24. Keine Konsolenfehler im Browser
25. Kein Schlüssel oder Geheimnis im Frontend-Bundle

### Während der Tests gefundene und behobene Fehler
- **Seiten wurden statisch vorgerendert:** Ohne Umgebungsvariablen beim Build wurden Dashboard und Fächer als statische Seiten gebaut. Behoben: Sitzungsprüfung liest immer zuerst das Cookie, geschützte Seiten sind explizit dynamisch.
- **Begrüßung falsch** („8 Uhr“ ließ sich nicht als Zahl lesen → immer „Guten Abend“). Behoben.
- **Erfolgsmeldung nach Schnellstart verschwand.** Behoben durch Weiterleitung mit Hinweisbanner.
- **iPad hochkant:** Die Fortschrittskarte stand allein in einer Zeile. Layout korrigiert.

## 4. Bekannte Einschränkungen / offene Punkte
- Ein unbekanntes Fach zeigt die Seite „Nicht gefunden“, der HTTP-Status ist dabei aber 200 statt 404. Das ist Next.js-Verhalten beim Streaming mit Ladeanzeige und für die Nutzung ohne Bedeutung.
- Kein echtes Rate-Limit beim Login (nur 0,8 s Verzögerung je Fehlversuch) – für eine Ein-Personen-App mit starkem Passwort ausreichend; vor öffentlichem Hosting ggf. ergänzen.
- Auf einem echten iPad noch nicht getestet. Getestet wurde mit Chromium in iPad-Auflösungen mit Touch-Emulation. Bitte einmal in Safari ansehen.
- Cloud-Deployment (Vercel + Turso) ist vorbereitet, aber noch nicht durchgeführt. Dafür brauchst du eigene Accounts.

## 5. Vorschlag für Phase 2 (Rückfragen vorab)
Vor dem Start brauche ich deine Entscheidung zu:
1. **Dateispeicher in der Cloud:** Vercel Blob (einfach, 1 GB gratis) oder Cloudflare R2 (10 GB gratis, etwas mehr Einrichtung)?
2. **Textextraktion** aus PDFs/Präsentationen lokal auf dem Server (kostenlos) – und bei gescannten Bildern Texterkennung über Claude (kostet Tokens) oder vorerst nur Textdokumente?

## Screenshots
`docs/screenshots/`: iPad quer (Dashboard), iPad hoch (Fachseite), iPhone (Fächer), Dunkelmodus, Desktop (Neues Fach).
