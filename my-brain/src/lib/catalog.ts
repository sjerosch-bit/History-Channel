/** Feste Auswahllisten (Farben, Symbole, Halbjahre, Standardfächer). */

export const SUBJECT_COLORS = {
  indigo: "#5b5bd6",
  blue: "#2f80ed",
  sky: "#0ea5e9",
  teal: "#13a89e",
  green: "#22a06b",
  lime: "#7cb518",
  amber: "#f59e0b",
  orange: "#f97316",
  red: "#e5484d",
  pink: "#e93d82",
  purple: "#8e4ec6",
  slate: "#64748b",
} as const;
export type SubjectColor = keyof typeof SUBJECT_COLORS;
export const COLOR_KEYS = Object.keys(SUBJECT_COLORS) as [SubjectColor, ...SubjectColor[]];

export const SUBJECT_ICONS = [
  "pen", "book", "calculator", "flask", "atom", "dna", "leaf", "globe", "landmark",
  "scale", "chart", "languages", "palette", "music", "code", "dumbbell", "brain", "sun",
] as const;
export type SubjectIcon = (typeof SUBJECT_ICONS)[number];

export const LEVELS = {
  LK: "Leistungskurs",
  GK: "Grundkurs",
  none: "Ohne Kursart",
} as const;
export type Level = keyof typeof LEVELS;
export const LEVEL_KEYS = Object.keys(LEVELS) as [Level, ...Level[]];

export const SEMESTERS = {
  EF: "Einführungsphase",
  Q1: "Q1 · 1. Halbjahr",
  Q2: "Q2 · 2. Halbjahr",
  Q3: "Q3 · 3. Halbjahr",
  Q4: "Q4 · 4. Halbjahr",
} as const;
export type Semester = keyof typeof SEMESTERS;
export const SEMESTER_KEYS = Object.keys(SEMESTERS) as [Semester, ...Semester[]];

export const TOPIC_STATUS = {
  open: "Offen",
  in_progress: "In Arbeit",
  done: "Gelernt",
} as const;
export type TopicStatus = keyof typeof TOPIC_STATUS;
export const TOPIC_STATUS_KEYS = Object.keys(TOPIC_STATUS) as [TopicStatus, ...TopicStatus[]];

export type DefaultSubject = { name: string; shortName: string; color: SubjectColor; icon: SubjectIcon };

export const DEFAULT_SUBJECTS: DefaultSubject[] = [
  { name: "Deutsch", shortName: "D", color: "red", icon: "pen" },
  { name: "Mathematik", shortName: "M", color: "blue", icon: "calculator" },
  { name: "Englisch", shortName: "E", color: "indigo", icon: "languages" },
  { name: "Französisch", shortName: "F", color: "sky", icon: "languages" },
  { name: "Spanisch", shortName: "S", color: "orange", icon: "languages" },
  { name: "Latein", shortName: "L", color: "amber", icon: "book" },
  { name: "Biologie", shortName: "Bio", color: "green", icon: "dna" },
  { name: "Chemie", shortName: "Ch", color: "teal", icon: "flask" },
  { name: "Physik", shortName: "Ph", color: "purple", icon: "atom" },
  { name: "Informatik", shortName: "Inf", color: "slate", icon: "code" },
  { name: "Geschichte", shortName: "G", color: "amber", icon: "landmark" },
  { name: "Erdkunde", shortName: "Ek", color: "lime", icon: "globe" },
  { name: "Politik / Sozialwissenschaften", shortName: "SoWi", color: "pink", icon: "scale" },
  { name: "Wirtschaft", shortName: "Wi", color: "teal", icon: "chart" },
  { name: "Philosophie", shortName: "PL", color: "purple", icon: "brain" },
  { name: "Religion / Ethik", shortName: "Rel", color: "sky", icon: "sun" },
  { name: "Kunst", shortName: "Ku", color: "pink", icon: "palette" },
  { name: "Musik", shortName: "Mu", color: "indigo", icon: "music" },
  { name: "Sport", shortName: "Sp", color: "orange", icon: "dumbbell" },
];
