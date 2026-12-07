# Bericht – MY BRAIN, Phase 4: Lernen (Lernzettel, Karteikarten, Abfragen)

**Datum:** 8. Dezember 2026 (über Nacht gebaut) · **Ergebnis:** Alle geplanten Phasen sind fertig. Nur die Texterkennung (OCR) ist weiter „später“, so wie du es entschieden hast.
**Automatische Tests:** 60/60 (7 neu) Unit-Tests ✅ · 52/52 (9 neu) Browser-Prüfungen ✅ · TypeScript ✅ · Build ohne Warnungen ✅

## 1. Deine Fragen von gestern Abend

**Läuft das über mein Pro-Abo?** Es gibt zwei getrennte Töpfe:

| | Claude Pro (dein Abo) | Anthropic Console (API-Guthaben) |
|---|---|---|
| Wofür | Claude-App (deine YouTube-/TikTok-Arbeit) **und** Claude Code, also auch dieses Bauen der App | Nur MY BRAIN: Fragen, Lernzettel, Karteikarten, Abfragen |
| Abrechnung | Monatsabo mit Nutzungslimits, die sich regelmäßig zurücksetzen | Prepaid-Guthaben, das du selbst auflädst |
| Beeinflusst das andere? | Nein – MY BRAIN verbraucht **nichts** von deinem Pro-Limit | Nein |

Wichtig: Das Bauen hier (Claude Code) und deine Video-Arbeit in der Claude-App teilen sich **dasselbe Pro-Limit**. Wenn du
an einem Tag viel mit beidem machst, kannst du schneller ans Limit kommen – dann heißt es warten, bis es zurückgesetzt
wird. Das *Benutzen* von MY BRAIN belastet dein Pro-Limit dagegen nicht.

**„Ich möchte immer die besten Antworten.“** Neu in den Einstellungen: **Vorauswahl „Immer Opus“**. Beim Lernen
(Lernzettel, Karteikarten, Abfragen) ist „Automatisch“ ohnehin immer Opus. Bei Fragen bleibt „Automatisch“ der Standard
(du hattest dich dafür entschieden) – mit einem Klick stellst du auf „Immer Opus“ um.

**Reichen 10 $, wenn ich viel hochlade und immer Opus nutze?** Schätzung mit Opus:

| Aktion | ungefähr |
|---|---|
| Frage | 5–12 Cent |
| Lernzettel aus einem Thema (viele Seiten) | 15–40 Cent |
| 10–20 Karteikarten oder eine Abfrage | 10–30 Cent |
| Wiederholen, Abfrage erneut machen, eigene Karten | **kostenlos** |
| Hochladen, Suchen, Lesen | **kostenlos** |

Mit 10 $ im Monat sind das z. B. rund 50 Opus-Fragen + 10 Lernzettel + 10 Kartenstapel. Wenn du merkst, dass es knapp
wird: Limit in den Einstellungen erhöhen und in der Console Guthaben nachladen – du behältst die volle Kontrolle,
es wird nie mehr ausgegeben als das Limit erlaubt. Viel Hochladen kostet nichts; Kosten entstehen nur, wenn Claude etwas tut.

## 2. Neue Funktionen
| Funktion | Details |
|---|---|
| Menüpunkt „Lernen“ | Alle Fächer mit Karten, fälligen Karten, Lernzetteln und Abfragen |
| Lernzettel | Aus einem Dokument, einem Thema oder dem ganzen Fach. Gegliedert mit Überschriften, Fachbegriffen und „Merke“. **Jede Aussage belegt** (Seite + Zitat, wie bei „Fragen“), Allgemeinwissen gelb markiert. Erscheint live beim Schreiben |
| Karteikarten | Claude erstellt 5–30 Karten. Jede Karte hat Quelle und Zitat. **Der Server prüft das Zitat wörtlich in deinen Unterlagen**; findet er es nicht, steht „Zitat ungeprüft“ an der Karte. Karten aus Allgemeinwissen sind markiert. Eigene Karten anlegen, alle Karten bearbeiten und löschen – kostenlos |
| Lernkartei | 5 Fächer: gewusst → nächstes Fach (Pause 1, 2, 5, 10, 21 Tage), nicht gewusst → zurück in Fach 1 und in derselben Runde noch einmal |
| Wiederholen | Karte → „Antwort zeigen“ → „Gewusst“ / „Nicht gewusst“; große Tasten fürs iPad |
| Abfragen | Multiple Choice mit 4 Antworten, sofortige Rückmeldung mit Erklärung und Quelle, Auswertung am Ende, Ergebnisse werden gespeichert (bestes Ergebnis sichtbar), beliebig oft wiederholbar |
| Dashboard | Hinweis „Heute fällig: N Karteikarten“ mit direktem Sprung je Fach |
| Fachseite / Dokumentseite | Link „Lernen“ auf der Fachseite, „Daraus lernen“ auf jeder Dokumentseite (Dokument vorausgewählt) |
| Einstellungen | Vorauswahl des Modells (Automatisch / Immer Opus / Sonnet / Haiku) |

## 3. Ehrliche Grenzen
- **Nicht mit der echten Claude-API getestet** (kein Schlüssel hier) – wie in Phase 3 gegen eine Nachbildung. Bitte morgen
  einmal einen Lernzettel und einen Kartenstapel erstellen und kurz prüfen.
- Pro Erstellung werden höchstens ca. 80 000 Zeichen Unterlagen verwendet (etwa 30–40 Seiten Fließtext). Ist es mehr,
  nimmt Claude den vorderen Teil und die App sagt das. Tipp: pro Thema oder Dokument erstellen statt fürs ganze Fach.
- Karteikarten und Abfragen können technisch keine API-Belege nutzen; deshalb die eigene Zitatprüfung. Ein „Zitat
  ungeprüft“ heißt nicht falsch, sondern: bitte in der Quelle nachsehen.
- Karteikarten werden nicht automatisch auf Doppelungen mit früheren Stapeln geprüft.
- Bilder und Scans ohne Text bleiben außen vor, bis die Texterkennung (OCR) kommt.

## 4. Tests
**Browser (echter Server, nachgebaute Claude-API):** Lernzettel aus „Daraus lernen“ (Dokument vorausgewählt, Opus,
Belege) · Karteikarten: 3 erstellt, geprüftes Zitat, „Zitat ungeprüft“, Allgemeinwissen · eigene Karte anlegen und
bearbeiten ohne API-Aufruf · Dashboard „Heute fällig: 4“ · Wiederholen inkl. „nicht gewusst“ → kommt in der Runde wieder ·
Abfrage richtig/falsch mit Erklärung und Quelle, Ergebnis 1/2 gespeichert · Vorauswahl „Immer Opus“ · 401 ohne Login,
422 bei Fach ohne Unterlagen · Lernzettel löschen · neue Seiten auf Desktop, iPad, iPhone, Dunkelmodus.
**Unit:** Lernkartei-Regeln, Materialsammlung (Dokument/Thema/Fach, fremdes Fach ausgeschlossen, Kürzung), Zitatprüfung,
Karten-Lebenszyklus, serverseitige Auswertung der Abfrage, Lösch-Kaskaden (Dokument, Thema, Fach).

### Während der Tests gefunden und behoben
- Nach der letzten Karte stand „Heute ist nichts fällig“ statt „Runde geschafft!“ (die Seite lädt nach jeder Bewertung neu). Behoben.
- Auf dem iPhone waren die Beschriftungen der unteren Leiste mit 6 Einträgen zu eng → dort steht jetzt „Optionen“ statt „Einstellungen“.
- Auf dem iPhone liefen die Knöpfe der Dokumentseite über den Rand (durch den neuen Knopf „Daraus lernen“). Behoben.

Ein Testlauf brach einmal beim Server-Neustart mit „Browser geschlossen“ ab (Testumgebung, nicht die App); zwei folgende vollständige Läufe waren fehlerfrei.

Screenshots: `docs/screenshots/ipad-hoch-lernen-fach.png`, `iphone-lernen-fach.png`, `iphone-abfrage.png`.

## 5. Morgen für dich
1. API-Schlüssel eintragen (siehe Bericht Phase 3, Abschnitt 8), falls noch nicht geschehen.
2. Ein paar echte Unterlagen hochladen → im Fach auf „Lernen“ → einen Lernzettel erstellen und prüfen.
3. Was dir nicht gefällt, einfach sagen – Texte, Farben, Abläufe lassen sich schnell anpassen.
4. Wenn du soweit bist: Texterkennung (OCR) für Fotos und Scans als nächster Schritt.
