/**
 * Übersicht, welche Funktionen tatsächlich eingebaut sind.
 * Alles mit status "planned" wird in der Oberfläche als „noch nicht verfügbar“ gekennzeichnet.
 */
export type Feature = {
  key: string;
  title: string;
  description: string;
  phase: number;
  status: "available" | "planned";
};

export const FEATURES: Feature[] = [
  { key: "dashboard", title: "Dashboard", description: "Überblick über Fächer, Themen und Abitur-Countdown.", phase: 1, status: "available" },
  { key: "subjects", title: "Fächerverwaltung", description: "Fächer anlegen, bearbeiten, sortieren, archivieren, löschen.", phase: 1, status: "available" },
  { key: "topics", title: "Themen je Fach", description: "Themen pro Halbjahr mit Lernstatus.", phase: 1, status: "available" },
  { key: "upload", title: "Dokumente hochladen", description: "PDFs, Bilder, Präsentationen und Texte einem Fach und Thema zuordnen.", phase: 2, status: "planned" },
  { key: "ai", title: "Claude fragen – mit Quellen", description: "Antworten zuerst aus deinen Unterlagen, Allgemeinwissen klar gekennzeichnet.", phase: 3, status: "planned" },
  { key: "learn", title: "Lernwerkzeuge", description: "Zusammenfassungen, Karteikarten und Abfragen aus deinen Unterlagen.", phase: 4, status: "planned" },
];

export function feature(key: string): Feature {
  const f = FEATURES.find((x) => x.key === key);
  if (!f) throw new Error(`Unbekannte Funktion: ${key}`);
  return f;
}
