/**
 * Übersicht, welche Funktionen tatsächlich eingebaut sind.
 * Alles mit status "planned" wird in der Oberfläche als „noch nicht verfügbar“ gekennzeichnet.
 */
export type Feature = {
  key: string;
  title: string;
  description: string;
  /** null = für später vorgemerkt, ohne feste Phase */
  phase: number | null;
  status: "available" | "planned";
};

export const FEATURES: Feature[] = [
  { key: "dashboard", title: "Dashboard", description: "Überblick über Fächer, Themen und Abitur-Countdown.", phase: 1, status: "available" },
  { key: "subjects", title: "Fächerverwaltung", description: "Fächer anlegen, bearbeiten, sortieren, archivieren, löschen.", phase: 1, status: "available" },
  { key: "topics", title: "Themen je Fach", description: "Themen pro Halbjahr mit Lernstatus.", phase: 1, status: "available" },
  { key: "upload", title: "Dokumente hochladen", description: "PDFs, Präsentationen, Word- und Textdateien mit Texterkennung; Bilder werden gespeichert. Suche in allen Texten.", phase: 2, status: "available" },
  { key: "ai", title: "KI fragen – mit Quellen", description: "Antworten zuerst aus deinen Unterlagen mit Quellenangabe, Allgemeinwissen klar gekennzeichnet. Kostenlos mit Google Gemini (Gratis-Kontingent) oder mit Claude: automatische Modellwahl (Haiku/Sonnet/Opus) mit Monatslimit.", phase: 3, status: "available" },
  { key: "ocr", title: "Texterkennung für Scans und Fotos", description: "Text aus Bildern und gescannten PDFs lesen (über Claude, kostenpflichtig).", phase: null, status: "planned" },
  { key: "learn", title: "Lernwerkzeuge", description: "Lernzettel mit Quellen, Karteikarten mit Lernkartei (5 Fächer) und Multiple-Choice-Abfragen – aus deinen Unterlagen erstellt; eigene Karten kostenlos.", phase: 4, status: "available" },
];

export function phaseLabel(f: Feature): string {
  return f.phase === null ? "später" : `Phase ${f.phase}`;
}

export function feature(key: string): Feature {
  const f = FEATURES.find((x) => x.key === key);
  if (!f) throw new Error(`Unbekannte Funktion: ${key}`);
  return f;
}
